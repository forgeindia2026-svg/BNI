package com.company.bni.referral;

import com.company.bni.auth.dto.LoginRequest;
import com.company.bni.category.dto.CategoryRequest;
import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.referral.dto.CreateReferralRequest;
import com.company.bni.referral.dto.FollowupRequest;
import com.company.bni.referral.dto.PublicEnquiryRequest;
import com.company.bni.referral.dto.UpdateReferralStatusRequest;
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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ReferralIntegrationTest {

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
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("data").get("accessToken").asText();
    }

    @Test
    void fullReferralLifecycleAndPublicEnquiryShouldWork() throws Exception {
        String adminToken = loginAndGetToken("admin@bni.local", "Admin@12345");

        // Setup Region & Chapter
        MvcResult regionRes = mockMvc.perform(post("/api/v1/admin/regions")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegionRequest("Chennai Metro", "CHN-METRO", "Chennai"))))
                .andExpect(status().isCreated()).andReturn();
        UUID regionId = UUID.fromString(
                objectMapper.readTree(regionRes.getResponse().getContentAsString()).get("data").get("id").asText());

        MvcResult chapterRes = mockMvc.perform(post("/api/v1/admin/chapters")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ChapterRequest(regionId, "Chennai Champions", "CHN-CHAMP", "Chennai", null, 100, true))))
                .andExpect(status().isCreated()).andReturn();
        UUID chapterId = UUID.fromString(
                objectMapper.readTree(chapterRes.getResponse().getContentAsString()).get("data").get("id").asText());

        UUID catTailor = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Ref-Tailoring", null))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());
        UUID catEvent = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Ref-Events", null))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());
        UUID catLight = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/categories")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CategoryRequest("Ref-Lighting", null))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // Onboard Tailor (Member A), Event Manager (Member B), Lighting (Member C)
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Suresh Tailor", "suresh@bni.local", "+919444444441", "Member@12345",
                                chapterId, catTailor, null, "Suresh Tailoring", "Custom suits", null, null, "Chennai"))))
                .andExpect(status().isCreated());

        MvcResult recipientRes = mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Meena Events", "meena@bni.local", "+919444444442", "Member@12345",
                                chapterId, catEvent, null, "Meena Event Planners", "Corporate events", null, null, "Chennai"))))
                .andExpect(status().isCreated()).andReturn();
        UUID recipientMemberId = UUID.fromString(
                objectMapper.readTree(recipientRes.getResponse().getContentAsString()).get("data").get("id").asText());

        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Vijay Lights", "vijay@bni.local", "+919444444443", "Member@12345",
                                chapterId, catLight, null, "Vijay Lighting", "LED solutions", null, null, "Chennai"))))
                .andExpect(status().isCreated());

        // Member A creates referral for Member B
        String sureshToken = loginAndGetToken("suresh@bni.local", "Member@12345");
        MvcResult refRes = mockMvc.perform(post("/api/v1/referrals")
                        .header("Authorization", "Bearer " + sureshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateReferralRequest(
                                recipientMemberId, null, null, null,
                                "Annual Corporate Event", "Need stage & catering for 300 guests",
                                new BigDecimal("250000.00"), null, "Private internal note"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("NEW"))
                .andExpect(jsonPath("$.data.publicReferralToken").isNotEmpty())
                .andReturn();

        JsonNode refData = objectMapper.readTree(refRes.getResponse().getContentAsString()).get("data");
        UUID referralId = UUID.fromString(refData.get("id").asText());
        String publicToken = refData.get("publicReferralToken").asText();

        // Public customer views referral link (unauthenticated)
        mockMvc.perform(get("/api/v1/public/referrals/" + publicToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.businessName").value("Meena Event Planners"))
                .andExpect(jsonPath("$.data.alreadySubmitted").value(false));

        // Customer submits enquiry with consent
        mockMvc.perform(post("/api/v1/public/referrals/" + publicToken + "/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new PublicEnquiryRequest(
                                "Ramesh Client", "+919888888888", "ramesh@client.com",
                                "Looking for event on Jan 15", "Afternoon", true
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.alreadySubmitted").value(true));

        // Recipient Member B updates status to QUOTATION_SENT & adds follow-up
        String meenaToken = loginAndGetToken("meena@bni.local", "Member@12345");
        mockMvc.perform(patch("/api/v1/referrals/" + referralId + "/status")
                        .header("Authorization", "Bearer " + meenaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateReferralStatusRequest(
                                ReferralStatus.QUOTATION_SENT, new BigDecimal("275000.00"), "Sent proposal"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("QUOTATION_SENT"));

        mockMvc.perform(post("/api/v1/referrals/" + referralId + "/followups")
                        .header("Authorization", "Bearer " + meenaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new FollowupRequest(
                                Instant.now().plusSeconds(86400), "Call client for quote approval"
                        ))))
                .andExpect(status().isCreated());

        // Unrelated Member C cannot access Member A->B referral (403 Forbidden)
        String vijayToken = loginAndGetToken("vijay@bni.local", "Member@12345");
        mockMvc.perform(get("/api/v1/referrals/" + referralId)
                        .header("Authorization", "Bearer " + vijayToken))
                .andExpect(status().isForbidden());
    }
}
