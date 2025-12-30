package com.chat.app.ChatRoomApp.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chat.app.ChatRoomApp.model.Message;

@RestController
public class MessageController {
    
    @GetMapping("/test")
    public String test() {
        return "Server is running! WebSocket should be available at /ws";
    }



    @MessageMapping("/message")
    @SendTo("/topic/return_to")
    public Message getContent(Message message) {
        try {
            Thread.sleep(2000);
        } catch (Exception e) {
            e.printStackTrace();
        }
        // Return the actual message received from the user
        return message;
    }
    
}
