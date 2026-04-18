package com.workshop.snake;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import java.util.Map;
import java.util.HashMap;

@Controller
public class GameController {
    
    // Sirve el HTML en la raíz
    @GetMapping("/")
    public String index() {
        return "index";  // Busca en templates/index.html
    }
    
    // API REST para estado del juego
    @GetMapping("/api/health")
    @ResponseBody
    public Map<String, String> health() {
        Map<String, String> status = new HashMap<>();
        status.put("status", "UP");
        status.put("game", "Neon Snake v1.0.0");
        status.put("message", "Workshop DevOps funcionando!");
        return status;
    }
}
