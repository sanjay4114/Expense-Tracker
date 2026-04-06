package com.budgetbuddy.controller;

import com.budgetbuddy.model.Budget;
import com.budgetbuddy.model.User;
import com.budgetbuddy.repository.BudgetRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/budget")
public class BudgetController {

    @Autowired
    private BudgetRepository budgetRepository;

    @GetMapping
    public ResponseEntity<Budget> getBudget(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return budgetRepository.findByUserId(user.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Budget> setBudget(@RequestBody Map<String, Double> payload, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        Double monthlyBudget = payload.get("monthlyBudget");
        
        Budget budget = budgetRepository.findByUserId(user.getId()).orElse(new Budget());
        budget.setUserId(user.getId());
        budget.setMonthlyBudget(monthlyBudget);
        
        Budget saved = budgetRepository.save(budget);
        return ResponseEntity.ok(saved);
    }
}
