package com.company.bni.engagement;

import com.company.bni.announcement.AnnouncementController.CreateAnnouncementRequest;
import com.company.bni.auth.dto.LoginRequest;
import com.company.bni.chapter.dto.ChapterRequest;
import com.company.bni.member.dto.CreateMemberRequest;
import com.company.bni.referral.dto.CreateReferralRequest;
import com.company.bni.region.dto.RegionRequest;
import com.company.bni.testimonial.TestimonialController.SubmitTestimonialRequest;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EngagementIntegrationTest {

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
    void notificationsTestimonialsAndAnnouncementsShouldWork() throws Exception {
        String adminToken = loginAndGetToken("admin@bni.local", "Admin@12345");

        UUID regionId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/regions")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                        new RegionRequest("East Region", "EAST-01", "East"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        UUID chapterId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/chapters")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(
                                        new ChapterRequest(regionId, "East Stars", "EAST-STAR", "Trichy", null, 100, true))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        mockMvc.perform(post("/api/v1/admin/members")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                "Ramesh", "ramesh@bni.local", "+919666666661", "Member@12345",
                                chapterId, null, "Catering", "Ramesh Catering", "Events catering", null, null, "Trichy"))))
                .andExpect(status().isCreated());

        UUID recipientId = UUID.fromString(objectMapper.readTree(
                mockMvc.perform(post("/api/v1/admin/members")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(new CreateMemberRequest(
                                        "Lakshmi", "lakshmi@bni.local", "+919666666662", "Member@12345",
                                        chapterId, null, "Photography", "Lakshmi Studio", "Wedding photography", null, null, "Trichy"))))
                        .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString()
        ).get("data").get("id").asText());

        // Referral creation triggers notification for Lakshmi
        String rameshToken = loginAndGetToken("ramesh@bni.local", "Member@12345");
        mockMvc.perform(post("/api/v1/referrals")
                        .header("Authorization", "Bearer " + rameshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateReferralRequest(
                                recipientId, null, null, null, "Wedding Shoot", null, null, null, null))))
                .andExpect(status().isCreated());

        String lakshmiToken = loginAndGetToken("lakshmi@bni.local", "Member@12345");
        MvcResult notifRes = mockMvc.perform(get("/api/v1/notifications")
                        .header("Authorization", "Bearer " + lakshmiToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1))
                .andReturn();

        UUID notifId = UUID.fromString(
                objectMapper.readTree(notifRes.getResponse().getContentAsString())
                        .get("data").get("items").get(0).get("id").asText());

        mockMvc.perform(patch("/api/v1/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + lakshmiToken))
                .andExpect(status().isOk());

        // Testimonial submit + admin approve
        MvcResult testRes = mockMvc.perform(post("/api/v1/testimonials")
                        .header("Authorization", "Bearer " + rameshToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new SubmitTestimonialRequest(
                                null, recipientId, "Amazing photography service for our client!"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.approvalStatus").value("PENDING"))
                .andReturn();
        UUID testimonialId = UUID.fromString(
                objectMapper.readTree(testRes.getResponse().getContentAsString()).get("data").get("id").asText());

        // Before approval, member list shouldn't see PENDING testimonial
        mockMvc.perform(get("/api/v1/testimonials").header("Authorization", "Bearer " + lakshmiToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());

        // Admin approves
        mockMvc.perform(patch("/api/v1/admin/testimonials/" + testimonialId + "/approve")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.approvalStatus").value("APPROVED"));

        mockMvc.perform(get("/api/v1/testimonials").header("Authorization", "Bearer " + lakshmiToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].approvalStatus").value("APPROVED"));

        // Admin publishes announcement
        mockMvc.perform(post("/api/v1/admin/announcements")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateAnnouncementRequest(
                                null, null, "Q1 Referral Challenge", "Top referrer wins recognition!"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/announcements").header("Authorization", "Bearer " + rameshToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].title").value("Q1 Referral Challenge"));
    }
}
