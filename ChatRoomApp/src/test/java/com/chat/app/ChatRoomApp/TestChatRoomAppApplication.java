package com.chat.app.ChatRoomApp;

import org.springframework.boot.SpringApplication;

public class TestChatRoomAppApplication {

	public static void main(String[] args) {
		SpringApplication.from(ChatRoomAppApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
