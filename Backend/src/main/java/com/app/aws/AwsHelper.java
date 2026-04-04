package com.app.aws;

import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminAddUserToGroupRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AdminRemoveUserFromGroupRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.ListUsersRequest;
import software.amazon.awssdk.services.cognitoidentityprovider.model.ListUsersResponse;


@Service
public class AwsHelper {

    private final CognitoIdentityProviderClient cognitoClient;
    private final String userPoolId = "us-east-1_mPdzoyJz9";
    public AwsHelper(CognitoIdentityProviderClient cognitoClient) {
        this.cognitoClient = cognitoClient;
    }

    private String getUsernameByEmail(String email){
        ListUsersRequest request = ListUsersRequest.builder()
                .userPoolId(userPoolId)
                .filter("email = \"" + email + "\"")   // Cognito filter syntax
                .attributesToGet("email")
                .build();

        ListUsersResponse response = cognitoClient.listUsers(request);
        if(response.users().isEmpty()){
            return null;
        }
        return response.users().get(0).username();
    }

    public String promoteUser(String email){
        String username = getUsernameByEmail(email);
        if(username == null) return null;
        addUserToGroup(username,"admin");
        removeUserFromGroup(username,"user");
        return "User successfully promoted";
    }
    private void addUserToGroup(String username, String gName){
        cognitoClient.adminAddUserToGroup(
                AdminAddUserToGroupRequest.builder()
                        .username(username)
                        .userPoolId(userPoolId)
                        .groupName(gName)
                        .build()
        );
    }

    private void removeUserFromGroup(String username, String gName)
    {
        cognitoClient.adminRemoveUserFromGroup(
                AdminRemoveUserFromGroupRequest.builder()
                        .userPoolId(userPoolId)
                        .groupName(gName)
                        .username(username)
                        .build()
        );
    }
    public String demoteUser(String email){
        String username = getUsernameByEmail(email);

        if(username == null) return null;

        addUserToGroup(username,"user");
        removeUserFromGroup(username,"admin");

        return "User demoted Successfully";
    }

}
