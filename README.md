# ATM Bankacılık Sistemi

Spring Boot 3 ve React 18 ile geliştirilmiş full-stack ATM bankacılık uygulaması. Banka yöneticisi (Admin) ve müşteri (Customer) rollerini destekler; para yatırma, çekme ve havale işlemlerini gerçek zamanlı olarak yönetir.

---

## İçindekiler

- [Özellikler](#özellikler)
- [Teknoloji Yığını](#teknoloji-yığını)
- [Mimari](#mimari)
- [Tasarım Desenleri](#tasarım-desenleri)
- [Proje Yapısı](#proje-yapısı)
- [Veritabanı Şeması](#veritabanı-şeması)
- [API Endpointleri](#api-endpointleri)
- [Güvenlik](#güvenlik)
- [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
- [Test Kullanıcıları](#test-kullanıcıları)
- [Ekranlar](#ekranlar)

---

## Özellikler

### Admin (Banka Yöneticisi)
- Tüm müşterileri sayfalı listele ve ara
- Bugün giriş yapan müşterileri görüntüle (SQL INNER JOIN)
- Müşteri detayını incele (hesap bilgileri + işlem özeti)
- Hesap engelle / engeli kaldır

### Müşteri (Customer)
- Kayıt ol ve giriş yap
- Anlık bakiye görüntüleme
- Para yatırma (Deposit)
- Para çekme (Withdraw) — yetersiz bakiye koruması
- Havale (Transfer) — hesap numarasına göre
- İşlem geçmişini filtrele ve sayfalı görüntüle

### Ortak Güvenlik
- 3 hatalı giriş denemesinde hesap otomatik bloke
- BCrypt ile şifrelenmiş parola saklama
- JWT tabanlı stateless kimlik doğrulama
- Rol bazlı yetkilendirme (Admin / Customer)

---

## Teknoloji Yığını

### Backend
| Bileşen | Teknoloji |
|---|---|
| Framework | Spring Boot 3.2 |
| Güvenlik | Spring Security + JWT (jjwt 0.12.3) |
| Veritabanı | H2 In-Memory |
| ORM | Spring Data JPA / Hibernate |
| Loglama | AOP (Spring AOP) + Dosya I/O |
| API Docs | Springdoc OpenAPI 3 (Swagger UI) |
| Yardımcı | Lombok |
| Build | Maven |

### Frontend
| Bileşen | Teknoloji |
|---|---|
| Framework | React 18 |
| Routing | React Router v6 |
| HTTP | Axios |
| Stil | Custom CSS (dark theme) |
| Font | Orbitron + Roboto (Google Fonts) |

---

## Mimari

Uygulama klasik **Katmanlı Mimari (Layered Architecture)** prensibine göre tasarlanmıştır:

```
Controller Layer   →  HTTP isteklerini karşılar, DTO dönüşümü yapar
    ↓
Service Layer      →  İş mantığı, doğrulama, strateji delegasyonu
    ↓
Repository Layer   →  Spring Data JPA, JPQL sorguları
    ↓
Entity Layer       →  JPA varlıkları, ilişkiler
```

### JPA Kalıtım Stratejisi

`User` soyut entity'si **SINGLE_TABLE** stratejisiyle kalıtım kullanır:

```
User (soyut — @Inheritance SINGLE_TABLE)
├── Admin       (@DiscriminatorValue "Admin")
└── Customer    (@DiscriminatorValue "Customer")
```

Tüm kullanıcılar tek `users` tablosunda `dtype` sütunuyla ayrılır.

### Entity İlişkileri

```
Admin (1) ────────< Customer (N)    @ManyToOne / @OneToMany
Customer (1) ──────── Account (1)   @OneToOne
Account (1) ────────< Transaction (N) @OneToMany
```

---

## Tasarım Desenleri

### 1. Strategy Pattern — İşlem Stratejileri

Para yatırma, çekme ve havale işlemleri `TransactionStrategy` arayüzü üzerinden yürütülür:

```
«interface» TransactionStrategy
    └── execute(account, amount, description)
         ├── DepositStrategy     → bakiye artırır
         ├── WithdrawStrategy    → bakiye doğrular, azaltır
         └── TransferStrategy    → iki hesap arası transfer
```

### 2. Factory Pattern — Strateji Fabrikası

```java
TransactionStrategyFactory.getStrategy(TransactionType.DEPOSIT)
// → DepositStrategy döner
```

Switch expression ile tip güvenli strateji seçimi sağlanır.

### 3. Builder Pattern

Lombok `@Builder` ile tüm DTO ve entity nesneleri fluent builder API'siyle oluşturulur:

```java
Transaction.builder()
    .type(TransactionType.DEPOSIT)
    .amount(amount)
    .balanceAfter(newBalance)
    .build();
```

### 4. Repository Pattern

Spring Data JPA `JpaRepository` ile veri erişim katmanı soyutlanmıştır. Özel sorgular için `@Query` JPQL kullanılır.

---

## Proje Yapısı

```
atm/
├── atm-backend/
│   └── src/main/java/com/atm/
│       ├── aspect/
│       │   └── LoggingAspect.java          # AOP loglama (@Around, @Before, @AfterThrowing)
│       ├── config/
│       │   └── SecurityConfig.java         # Spring Security + CORS ayarları
│       ├── controller/
│       │   ├── AuthController.java         # /api/auth/login, /api/auth/register
│       │   ├── AdminController.java        # /api/admin/** (ADMIN rolü)
│       │   └── CustomerController.java     # /api/customer/** (CUSTOMER rolü)
│       ├── dto/
│       │   ├── request/                    # LoginRequest, RegisterRequest, TransactionRequest
│       │   └── response/                   # ApiResponse<T>, PagedResponse<T>, CustomerResponse
│       ├── entity/
│       │   ├── BaseEntity.java             # id, createdAt, updatedAt (@MappedSuperclass)
│       │   ├── User.java                   # Soyut kullanıcı (@Inheritance SINGLE_TABLE)
│       │   ├── Admin.java                  # Banka yöneticisi
│       │   ├── Customer.java               # Müşteri
│       │   ├── Account.java                # Banka hesabı
│       │   └── Transaction.java            # İşlem kaydı
│       ├── enums/
│       │   ├── Role.java                   # ADMIN, CUSTOMER
│       │   ├── AccountStatus.java          # ACTIVE, BLOCKED, CLOSED
│       │   └── TransactionType.java        # DEPOSIT, WITHDRAWAL, TRANSFER
│       ├── exception/
│       │   └── GlobalExceptionHandler.java # @RestControllerAdvice
│       ├── repository/
│       │   ├── CustomerRepository.java
│       │   ├── AccountRepository.java
│       │   └── TransactionRepository.java
│       ├── security/
│       │   ├── JwtTokenProvider.java       # Token üretimi ve doğrulaması
│       │   ├── JwtAuthenticationFilter.java
│       │   ├── UserPrincipal.java
│       │   └── CustomUserDetailsService.java
│       ├── service/
│       │   ├── interfaces/                 # AuthService, AdminService, CustomerService...
│       │   └── impl/                       # Servis implementasyonları
│       ├── strategy/
│       │   ├── TransactionStrategy.java    # Strategy arayüzü
│       │   ├── DepositStrategy.java
│       │   ├── WithdrawStrategy.java
│       │   ├── TransferStrategy.java
│       │   └── TransactionStrategyFactory.java
│       └── util/
│           ├── FileLogger.java             # Dosya tabanlı loglama
│           └── AccountNumberGenerator.java # TR + 16 haneli hesap no üretici
│
├── atm-frontend/
│   └── src/
│       ├── context/
│       │   └── AuthContext.jsx             # Global auth state (Context API)
│       ├── services/
│       │   ├── api.js                      # Axios instance + interceptor
│       │   └── adminService.js             # Admin API çağrıları
│       └── components/
│           ├── common/
│           │   ├── Navbar.jsx              # Rol bazlı navigasyon
│           │   └── ProtectedRoute.jsx      # Rol korumalı route
│           ├── auth/
│           │   ├── Login.jsx
│           │   └── Register.jsx
│           ├── customer/
│           │   ├── Dashboard.jsx           # Bakiye + son işlemler
│           │   ├── Deposit.jsx             # Para yatırma
│           │   ├── Withdraw.jsx            # Para çekme
│           │   ├── Transfer.jsx            # Havale
│           │   └── TransactionHistory.jsx  # Filtreli işlem geçmişi
│           └── admin/
│               ├── AdminDashboard.jsx      # İstatistikler + bugünkü girişler
│               ├── CustomerList.jsx        # Sayfalı müşteri listesi
│               └── CustomerDetail.jsx      # Müşteri detay sayfası
│
└── .gitignore
```

---

## Veritabanı Şeması

H2 in-memory veritabanı kullanılır. Uygulama başlarken `data.sql` ile örnek veriler yüklenir.

```
┌──────────────────────────────────┐
│            users                 │
│  id, dtype, username, email,     │
│  password, first_name,           │
│  last_name, phone_number, role,  │
│  login_attempts, is_blocked,     │
│  last_login_date, admin_id       │
│  (admin_id → users.id FK)        │
└──────────────────────────────────┘
           │ 1
           │
           │ N
┌──────────────────────────────────┐
│           accounts               │
│  id, account_number, balance,    │
│  status, customer_id             │
│  (customer_id → users.id FK)     │
└──────────────────────────────────┘
           │ 1
           │
           │ N
┌──────────────────────────────────┐
│          transactions            │
│  id, transaction_type, amount,   │
│  balance_after, description,     │
│  target_account_number,          │
│  account_id, created_at          │
└──────────────────────────────────┘
```

---

## API Endpointleri

### Kimlik Doğrulama — `/api/auth`

| Metod | URL | Açıklama |
|---|---|---|
| POST | `/api/auth/login` | Giriş yap, JWT döner |
| POST | `/api/auth/register` | Yeni müşteri kaydı |

### Admin — `/api/admin` *(JWT + ADMIN rolü gerekli)*

| Metod | URL | Açıklama |
|---|---|---|
| GET | `/api/admin/customers` | Sayfalı müşteri listesi |
| GET | `/api/admin/customers/search?q=` | Müşteri ara |
| GET | `/api/admin/customers/{id}` | Müşteri detayı |
| GET | `/api/admin/customers/today-logins` | Bugün giriş yapanlar |
| PUT | `/api/admin/customers/{id}/toggle-block` | Engelle/kaldır |

### Müşteri — `/api/customer` *(JWT + CUSTOMER rolü gerekli)*

| Metod | URL | Açıklama |
|---|---|---|
| GET | `/api/customer/profile` | Profil + hesap bilgisi |
| POST | `/api/customer/deposit` | Para yatır |
| POST | `/api/customer/withdraw` | Para çek |
| POST | `/api/customer/transfer` | Havale yap |
| GET | `/api/customer/transactions` | İşlem geçmişi (sayfalı + filtreli) |

---

## Güvenlik

### JWT Akışı

```
1. POST /api/auth/login  { username, password }
2. AuthService → şifre doğrula (BCrypt)
3. Başarılıysa → loginAttempts sıfırla, lastLoginDate güncelle
4. JWT token üret (24 saat geçerli)
5. Response: { token, user }

6. Sonraki istekler: Authorization: Bearer <token>
7. JwtAuthenticationFilter → token doğrula, SecurityContext'e yükle
```

### 3 Deneme Kilidi

```
Hatalı giriş → loginAttempts++
loginAttempts == 3 → isBlocked = true
Blokeli hesap girişi → 403 AccountBlockedException
Admin bloğu kaldırabilir → isBlocked = false, loginAttempts = 0
```

### AOP Loglama

`LoggingAspect` üç seviyede log tutar:

| Advice | Kapsam | Ne Loglanır |
|---|---|---|
| `@Around` | Service katmanı | Metod adı + çalışma süresi (ms) |
| `@Before` | Controller katmanı | İstek geldiğinde metod adı |
| `@AfterThrowing` | Tüm katmanlar | Exception mesajı |

Şifre içeren argümanlar otomatik maskelenir: `[MASKED]`

Loglar hem konsola hem `logs/atm-transactions.log` dosyasına yazılır.

---

## Kurulum ve Çalıştırma

### Gereksinimler

- Java 17+
- Maven 3.8+
- Node.js 18+

### Backend

```bash
cd atm-backend
mvn spring-boot:run
```

Uygulama `http://localhost:8080` adresinde başlar.

### Frontend

```bash
cd atm-frontend
npm install
npm start
```

Uygulama `http://localhost:3000` adresinde başlar.

### Faydalı URL'ler

| URL | Açıklama |
|---|---|
| `http://localhost:3000` | React uygulaması |
| `http://localhost:8080/swagger-ui.html` | Swagger API dokümantasyonu |
| `http://localhost:8080/h2-console` | H2 veritabanı konsolu |

**H2 Konsol Bağlantı Bilgileri:**
- JDBC URL: `jdbc:h2:mem:atmdb`
- Username: `sa`
- Password: *(boş)*

---

## Test Kullanıcıları

| Rol | Kullanıcı Adı | Şifre | Açıklama |
|---|---|---|---|
| Admin | `admin` | `admin123` | Banka yöneticisi |
| Customer | *(register ile oluştur)* | — | Kayıt ekranından yeni müşteri aç |

---

## Ekranlar

### Müşteri Akışı

```
/login → /register → /customer/dashboard
                           ├── /customer/deposit        (Para Yatır)
                           ├── /customer/withdraw       (Para Çek)
                           ├── /customer/transfer       (Havale)
                           └── /customer/transactions   (İşlem Geçmişi)
```

### Admin Akışı

```
/login → /admin/dashboard
              ├── /admin/customers         (Müşteri Listesi)
              │       └── /admin/customers/:id  (Müşteri Detayı)
              └── (Bugünkü girişler dashboard'da)
```

---

## SOLID Prensipleri

| Prensip | Uygulama |
|---|---|
| **S** — Single Responsibility | Her servis tek bir domain'i yönetir (Auth, Customer, Transaction, Admin) |
| **O** — Open/Closed | Yeni işlem tipi eklemek için yalnızca yeni bir `Strategy` sınıfı + Factory'ye 1 satır yeterli |
| **L** — Liskov Substitution | `Admin` ve `Customer`, `User` yerine kullanılabilir |
| **I** — Interface Segregation | `AuthService`, `CustomerService`, `TransactionService` ayrı arayüzler |
| **D** — Dependency Inversion | Controller'lar interface'e bağımlı, impl'e değil |
