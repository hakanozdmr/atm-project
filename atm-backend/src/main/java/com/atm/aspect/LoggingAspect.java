package com.atm.aspect;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;

/**
 * AOP Logging Aspect - intercepts all service method calls.
 * Logs method entry, exit, execution time, and exceptions.
 *
 * Satisfies: "Yapılan her bir işlem için mutlaka loglama tutmak gerekiyor"
 */
@Slf4j
@Aspect
@Component
public class LoggingAspect {

    /**
     * Pointcut: all methods in service.impl package.
     */
    @Pointcut("execution(* com.atm.service.impl.*.*(..))")
    public void serviceLayer() {}

    /**
     * Pointcut: all methods in controller package.
     */
    @Pointcut("execution(* com.atm.controller.*.*(..))")
    public void controllerLayer() {}

    /**
     * Around advice: logs execution time for all service methods.
     */
    @Around("serviceLayer()")
    public Object logServiceExecution(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().toShortString();
        long startTime = System.currentTimeMillis();

        log.debug(">>> SERVICE: {} | Args: {}", methodName,
                Arrays.toString(maskSensitiveArgs(joinPoint.getArgs())));

        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - startTime;
            log.debug("<<< SERVICE: {} | Duration: {}ms", methodName, duration);
            return result;
        } catch (Exception ex) {
            log.error("!!! SERVICE ERROR: {} | Exception: {}", methodName, ex.getMessage());
            throw ex;
        }
    }

    /**
     * Before advice: logs every controller request.
     */
    @Before("controllerLayer()")
    public void logControllerRequest(JoinPoint joinPoint) {
        log.info("REQUEST: {}", joinPoint.getSignature().toShortString());
    }

    /**
     * AfterThrowing advice: logs all exceptions thrown from services.
     */
    @AfterThrowing(pointcut = "serviceLayer()", throwing = "ex")
    public void logException(JoinPoint joinPoint, Throwable ex) {
        log.error("EXCEPTION in {}: {}", joinPoint.getSignature().toShortString(), ex.getMessage());
    }

    /**
     * Masks password fields from log output for security.
     */
    private Object[] maskSensitiveArgs(Object[] args) {
        return Arrays.stream(args)
                .map(arg -> {
                    if (arg == null) return "null";
                    String argStr = arg.toString();
                    // Mask if it looks like a request with password
                    if (argStr.toLowerCase().contains("password")) {
                        return "[MASKED]";
                    }
                    return arg;
                })
                .toArray();
    }
}
