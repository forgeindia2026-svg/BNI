package com.company.bni.referral.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PublicEnquiryRequest(
        @NotBlank(message = "Your name is required")
        @Size(max = 150)
        String customerName,
        @NotBlank(message = "Phone number is required")
        @Size(max = 30)
        String customerPhone,
        @Email(message = "Invalid email format")
        @Size(max = 255)
        String customerEmail,
        @NotBlank(message = "Enquiry details are required")
        @Size(max = 2000)
        String enquiryDetails,
        @Size(max = 100)
        String preferredContactTime,
        @AssertTrue(message = "Customer consent is required to submit this enquiry")
        boolean consentGiven
) {}
