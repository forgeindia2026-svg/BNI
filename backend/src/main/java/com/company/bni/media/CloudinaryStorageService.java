package com.company.bni.media;

import com.company.bni.common.exception.BusinessException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;

@Service
public class CloudinaryStorageService {

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final ObjectMapper objectMapper;
    private final RestTemplate restTemplate = new RestTemplate();

    public CloudinaryStorageService(
            @Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret,
            ObjectMapper objectMapper) {
        this.cloudName = cloudName != null ? cloudName.trim() : "";
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.apiSecret = apiSecret != null ? apiSecret.trim() : "";
        this.objectMapper = objectMapper;
    }

    public boolean isEnabled() {
        return !cloudName.isBlank() && !apiKey.isBlank() && !apiSecret.isBlank();
    }

    public String upload(MultipartFile file, String folder) {
        try {
            long timestamp = Instant.now().getEpochSecond();
            String paramsToSign = "folder=" + folder + "&timestamp=" + timestamp + apiSecret;
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            String signature = HexFormat.of().formatHex(md.digest(paramsToSign.getBytes(StandardCharsets.UTF_8)));

            String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.bin";
            ByteArrayResource fileResource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return originalName;
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", fileResource);
            body.add("api_key", apiKey);
            body.add("timestamp", String.valueOf(timestamp));
            body.add("folder", folder);
            body.add("signature", signature);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            String url = "https://api.cloudinary.com/v1_1/" + cloudName + "/auto/upload";
            ResponseEntity<String> response = restTemplate.postForEntity(url, new HttpEntity<>(body, headers), String.class);
            JsonNode json = objectMapper.readTree(response.getBody());
            String secureUrl = json.path("secure_url").asText("");
            if (secureUrl.isBlank()) {
                throw new BusinessException("Cloudinary upload did not return a URL", HttpStatus.BAD_GATEWAY);
            }
            return secureUrl;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new BusinessException("Failed to upload media to Cloudinary: " + ex.getMessage(), HttpStatus.BAD_GATEWAY);
        }
    }
}
