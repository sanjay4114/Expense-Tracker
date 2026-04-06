package com.budgetbuddy.controller;

import com.budgetbuddy.model.Expense;
import com.budgetbuddy.model.User;
import com.budgetbuddy.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseRepository expenseRepository;

    @GetMapping
    public ResponseEntity<List<Expense>> getAllExpenses(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Expense> expenses = expenseRepository.findByUserIdOrderByDateDesc(user.getId());
        return ResponseEntity.ok(expenses);
    }

    @PostMapping
    public ResponseEntity<Expense> createExpense(@RequestBody Expense expense, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        expense.setUserId(user.getId());
        Expense saved = expenseRepository.save(expense);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Expense> updateExpense(@PathVariable Long id, @RequestBody Expense expenseDetails, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        
        return expenseRepository.findById(id).map(expense -> {
            if (!expense.getUserId().equals(user.getId())) {
                return ResponseEntity.status(403).<Expense>build();
            }
            expense.setAmount(expenseDetails.getAmount());
            expense.setCategory(expenseDetails.getCategory());
            expense.setDate(expenseDetails.getDate());
            expense.setDescription(expenseDetails.getDescription());
            return ResponseEntity.ok(expenseRepository.save(expense));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id, Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        
        return expenseRepository.findById(id).map(expense -> {
            if (!expense.getUserId().equals(user.getId())) {
                return ResponseEntity.status(403).<Void>build();
            }
            expenseRepository.delete(expense);
            return ResponseEntity.ok().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
