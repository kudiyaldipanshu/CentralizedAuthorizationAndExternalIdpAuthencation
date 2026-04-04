package com.app.controller;

import com.app.aws.AwsHelper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {
    private final AwsHelper helper;

    public UserController(AwsHelper helper) {
        this.helper = helper;
    }

    @GetMapping("/admin")
    public Map<String,String> adminResource(){
        return Map.of(
                "status","success",
                "message","Welcome as admin"
        );
    }

    @GetMapping("/user")
    public Map<String,String> userResource(){
        return Map.of(
                "status","success",
                "message","Welcome as User"
        );
    }

    @PostMapping("/user/promote")
    public ResponseEntity<?> promoteUser(@RequestBody Map<String,String> email){
        System.out.println("------------------------------        " + email.get("email") + "     ----------------------------------");
        String result = helper.promoteUser(email.get("email"));
        return result == null ? new ResponseEntity<>("User not found", HttpStatus.BAD_REQUEST)
                : ResponseEntity.ok(Map.of("message",result));
    }

    @PostMapping("/user/demote")
    public ResponseEntity<?> demoteUser(@RequestBody Map<String,String> email){
        String result = helper.demoteUser(email.get("email"));
        System.out.println("---------------------      Result :     " + result);
        return result == null ? new ResponseEntity<>("User not found", HttpStatus.BAD_REQUEST)
                : ResponseEntity.ok(Map.of("message",result));
    }
}
