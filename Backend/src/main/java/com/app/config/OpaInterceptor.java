package com.app.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.servlet.HandlerInterceptor;
import tools.jackson.databind.ObjectMapper;

import java.util.Base64;
import java.util.Map;

@Component
public class OpaInterceptor implements HandlerInterceptor {

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final String OPA_URL = "http://localhost:8181/v1/data/authz/allow";
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            response.setStatus(HttpServletResponse.SC_OK);
            return true;
        }

        String authHeader = request.getHeader("Authorization");
        if(authHeader == null || !authHeader.startsWith("Bearer ")){
            response.sendError(401,"Forbidden");
            return false;
        }
        try{
            String token = authHeader.substring(7);
            String[] parts = token.split("\\.");
            String payload = new String(Base64.getDecoder().decode(parts[1]));
            Map claims = objectMapper.readValue(payload,Map.class);
            Map filteredClaims = Map.of(
                    "roles",claims.get("roles"),
                    "username",claims.get("username")
            );
            Map<String,Object> opaInput = Map.of("input",Map.of(
                    "claims",filteredClaims,
                    "method",request.getMethod(),
                    "path",request.getRequestURI()
            ));
            @Nullable Map opaResponse = restTemplate.postForObject(OPA_URL,opaInput,Map.class);
            boolean allowed = opaResponse != null && Boolean.TRUE.equals(opaResponse.get("result"));
            if (allowed) return true;
        }
        catch (Exception e){
            e.printStackTrace();
        }

        response.sendError(403,"Operation Forbidden");
        return false;
    }


}
