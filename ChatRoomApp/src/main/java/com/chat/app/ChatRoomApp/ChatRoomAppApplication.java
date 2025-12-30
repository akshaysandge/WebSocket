package com.chat.app.ChatRoomApp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = {"com.chat.app"})
public class ChatRoomAppApplication {

	public static void main(String[] args) {
		SpringApplication.run(ChatRoomAppApplication.class, args);
	}

}
