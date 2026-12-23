package com.company.bni.organisation;

import com.company.bni.auth.dto.LoginRequest;
import com.company.bni.category.dto.CategoryRequest;
import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.region.dto.RegionRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrganisationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String identifier, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(identifier, password))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("data").get("accessToken").asText();
    }

    @Test
    void organisationHierarchyCapacityExclusivityAndRbacShouldWork() throws Exception {
        String adminToken = loginAndGetToken("admin@bni.local", "Admin@12345");

        // 1. Create Region
        MvcResult regionRes = mockMvc.perform(post("/api/v1/admin/regions")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegionRequest("Tamil Nadu South", "TN-SOUTH", "South TN Region"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.code").value("TN-SOUTH"))
                .andReturn();
        UUID regionId = UUID.fromString(
                objectMapper.readTree(regionRes.getResponse().getContentAsString()).get("data").get("id").asText()
        );

        // 2. Create Chapter with capacity=2 and categoryExclusivityEnabled=true
        MvcResult chapterRes = mockMvc.perform(post("/api/v1/admin/chapters")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ChapterRequest(regionId, "Madurai Titans", "MDU-TITANS", "Madurai", "Test chapter", 2, true))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.capacity").value(2))
                .andReturn();
        UUID chapterId = UUID.fromString(
                objectMapper.readTree(chapterRes.getResponse().getContentAsString()).get("data").get("id").asText()
        );

        // 3. Create categories for test
        UUID cat1 = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Apparel", "Tailoring"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());
        UUID cat2 = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Events", "Event planning"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());
        UUID cat3 = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Electricals", "LED lighting"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // 4. Onboard Member 1
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Karthik Raja", "karthik@bni.local", "+919111111111", "Member@12345",
                                chapterId, cat1, null, "Raja Tailors", "Bespoke tailoring", null, null, "Madurai"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.businessName").value("Raja Tailors"));

        // 5. Category exclusivity: Member 2 with cat1 in same chapter must fail (409)
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Priya Sharma", "priya@bni.local", "+919222222222", "Member@12345",
                                chapterId, cat1, null, "Priya Stitch", "Apparel", null, null, "Madurai"
                        ))))
                .andExpect(status().isConflict());

        // 6. Onboard Member 2 with cat2 -> succeeds (fills capacity=2)
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Priya Sharma", "priya@bni.local", "+919222222222", "Member@12345",
                                chapterId, cat2, null, "Priya Events", "Event management", null, null, "Madurai"
                        ))))
                .andExpect(status().isCreated());

        // 7. Capacity reached: Member 3 with cat3 must fail (400)
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Arun Kumar", "arun@bni.local", "+919333333333", "Member@12345",
                                chapterId, cat3, null, "Arun Lights", "LED lighting", null, null, "Madurai"
                        ))))
                .andExpect(status().isBadRequest());

        // 8. Business Member cannot create Region (403 Forbidden) and can view own chapter directory
        String memberToken = loginAndGetToken("karthik@bni.local", "Member@12345");
        mockMvc.perform(post("/api/v1/admin/regions")
                        .header("Authorization", "Bearer " + memberToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegionRequest("Illegal Region", "ILLEGAL", "Should fail"))))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/members?search=Priya")
                        .header("Authorization", "Bearer " + memberToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].businessName").value("Priya Events"));
    }
}
