package com.atm.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * File-based logger for ATM transactions.
 * Writes transaction records to a log file (I/O output).
 * Satisfies the "io(input/output) dosya kaydetmek" requirement.
 */
@Slf4j
@Component
public class FileLogger {

    @Value("${atm.log.file.path:logs/atm-transactions.log}")
    private String logFilePath;

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Appends a transaction log entry to the log file.
     */
    public void logTransaction(String username, String accountNumber,
                                String transactionType, String amount, String balanceAfter) {
        String logEntry = buildLogEntry(username, accountNumber, transactionType, amount, balanceAfter);
        writeToFile(logEntry);
        log.info("Transaction logged to file: {}", logEntry);
    }

    /**
     * Appends a login log entry to the log file.
     */
    public void logLogin(String username, boolean success, String ipAddress) {
        String entry = String.format("[%s] LOGIN | User: %-20s | Status: %-7s | IP: %s%n",
                LocalDateTime.now().format(FORMATTER),
                username,
                success ? "SUCCESS" : "FAILED",
                ipAddress
        );
        writeToFile(entry);
    }

    private String buildLogEntry(String username, String accountNumber,
                                  String type, String amount, String balanceAfter) {
        return String.format("[%s] TRANSACTION | User: %-15s | Account: %-20s | Type: %-12s | Amount: %-12s | Balance After: %s%n",
                LocalDateTime.now().format(FORMATTER),
                username,
                accountNumber,
                type,
                amount,
                balanceAfter
        );
    }

    private void writeToFile(String content) {
        try {
            Path path = Paths.get(logFilePath);
            // Create parent directories if they don't exist
            if (path.getParent() != null) {
                Files.createDirectories(path.getParent());
            }
            try (PrintWriter writer = new PrintWriter(new FileWriter(path.toFile(), true))) {
                writer.print(content);
            }
        } catch (IOException e) {
            log.error("Failed to write to log file: {}", e.getMessage());
        }
    }
}
