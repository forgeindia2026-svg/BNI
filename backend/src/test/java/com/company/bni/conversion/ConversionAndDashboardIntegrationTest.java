package com.company.bni.conversion;

import com.company.bni.auth.dto.LoginRequest;
import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.conversion.dto.SubmitConversionRequest;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.referral.dto.CreateReferralRequest;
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
import java.time.LocalDate;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ConversionAndDashboardIntegrationTest {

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
    void conversionVerificationDashboardAndCsvExportShouldWork() throws Exception {
        String adminToken = loginAndGetToken("admin@bni.local", "Admin@12345");

        // Setup Region & Chapter
        UUID regionId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/regions")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                        new RegionRequest("West Region", "WEST-01", "West"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        UUID chapterId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/chapters")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                        new ChapterRequest(regionId, "West Winners", "WEST-WIN", "Coimbatore", null, 100, true))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // Onboard 2 members using custom categories
        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Anand", "anand@bni.local", "+919555555551", "Member@12345",
                                chapterId, null, "Solar Power", "Anand Solar", "Solar panels", null, null, "Coimbatore"))))
                .andExpect(status().isCreated());

        UUID recipientId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/members")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                        "Divya", "divya@bni.local", "+919555555552", "Member@12345",
                                        chapterId, null, "Interior Design", "Divya Interiors", "Interiors", null, null, "Coimbatore"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // Anand creates referral for Divya
        String anandToken = loginAndGetToken("anand@bni.local", "Member@12345");
        UUID referralId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/referrals")
                                .header("Authorization", "Bearer " + anandToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CreateReferralRequest(
                                        recipientId, "Client X", "+919777777777", null,
                                        "Office Interior", "Full fitout", new BigDecimal("500000.00"), null, null))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // Divya submits conversion
        String divyaToken = loginAndGetToken("divya@bni.local", "Member@12345");
        MvcResult convRes = mockMvc.perform(post("/api/v1/referrals/" + referralId + "/conversions")
                        .header("Authorization", "Bearer " + divyaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitConversionRequest(
                                new BigDecimal("450000.00"), new BigDecimal("200000.00"),
                                LocalDate.now(), "INV-101", "Signed contract"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.verificationStatus").value("PENDING_VERIFICATION"))
                .andReturn();

        UUID conversionId = UUID.fromString(
                objectMapper.readTree(convRes.getResponse().getContentAsString()).get("data").get("id").asText());

        // Member cannot verify own conversion (403)
        mockMvc.perform(patch("/api/v1/conversions/" + conversionId + "/verify")
                        .header("Authorization", "Bearer " + divyaToken))
                .andExpect(status().isForbidden());

        // Super Admin verifies conversion
        mockMvc.perform(patch("/api/v1/conversions/" + conversionId + "/verify")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verificationStatus").value("APPROVED"));

        // Dashboard reflects exact verified closed business value for Divya
        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header("Authorization", "Bearer " + divyaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verifiedConversionsCount").value(1))
                .andExpect(jsonPath("$.data.verifiedClosedBusinessValue").value(450000.0));

        // CSV Export works
        mockMvc.perform(get("/api/v1/reports/conversions/export")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("text/csv"));
    }
}
