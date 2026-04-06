package com.budgetbuddy.controller;

import com.budgetbuddy.model.Budget;
import com.budgetbuddy.model.Expense;
import com.budgetbuddy.model.User;
import com.budgetbuddy.repository.BudgetRepository;
import com.budgetbuddy.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/summary")
public class SummaryController {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @GetMapping("/month")
    public ResponseEntity<Map<String, Object>> getMonthlySummary(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Expense> expenses = expenseRepository.findByUserIdOrderByDateDesc(user.getId());
        
        LocalDate now = LocalDate.now();
        String currentMonthPrefix = now.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String todayString = now.format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));

        double totalMonth = 0;
        double totalToday = 0;

        for (Expense e : expenses) {
            if (e.getDate() != null) {
                if (e.getDate().startsWith(currentMonthPrefix)) {
                    totalMonth += e.getAmount();
                }
                if (e.getDate().equals(todayString)) {
                    totalToday += e.getAmount();
                }
            }
        }

        double dailyAverage = totalMonth / now.getDayOfMonth(); // Average per day passed
        // For simplicity matching the frontend, we could also do totalMonth / daysInMonth

        double budgetAmount = budgetRepository.findByUserId(user.getId())
                .map(Budget::getMonthlyBudget)
                .orElse(0.0);

        double remainingBudget = budgetAmount - totalMonth;
        boolean budgetExceeded = remainingBudget < 0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalMonth", totalMonth);
        summary.put("totalToday", totalToday);
        summary.put("dailyAverage", dailyAverage);
        summary.put("remainingBudget", remainingBudget);
        summary.put("budgetExceeded", budgetExceeded);

        return ResponseEntity.ok(summary);
    }

    @GetMapping("/category")
    public ResponseEntity<List<Map<String, Object>>> getCategorySummary(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<Expense> expenses = expenseRepository.findByUserIdOrderByDateDesc(user.getId());

        LocalDate now = LocalDate.now();
        String currentMonthPrefix = now.format(DateTimeFormatter.ofPattern("yyyy-MM"));

        Map<String, Double> categoryTotals = new HashMap<>();
        for (Expense e : expenses) {
            if (e.getDate() != null && e.getDate().startsWith(currentMonthPrefix)) {
                categoryTotals.merge(e.getCategory(), e.getAmount(), Double::sum);
            }
        }

        List<Map<String, Object>> summary = categoryTotals.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("category", entry.getKey());
                    map.put("total", entry.getValue());
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(summary);
    }
}
