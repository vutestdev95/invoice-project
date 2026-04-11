# CLAUDE.md - Project Context

## Project Overview

NX monorepo cho hệ thống e-invoice. Backend dùng NestJS (v11), TypeScript.

## Monorepo Structure

```
apps/
  bff/              # Backend For Frontend - API gateway cho client
  e-invoice/        # Core e-invoice service
  e-invoice-e2e/    # E2E tests cho e-invoice
libs/
  configuration/    # Base & App configuration với class-validator
  constants/        # Enums (HTTP_MESSAGE, RequestEnum), constants
  interceptor/      # NestJS interceptors (LoggerInterceptor, ExceptionInterceptor)
  interfaces/       # Shared DTOs/interfaces (ResponseDto)
  middlewares/      # NestJS middlewares (hiện chưa có middleware nào active)
  utils/            # Utility functions (getProcessId, ...)
```

## Path Aliases (tsconfig.base.json)

```
@common/constants/*       -> libs/constants/src/lib/*
@common/configuration/*   -> libs/configuration/src/lib/*
@common/middlewares/*      -> libs/middlewares/src/lib/*
@common/utils/*            -> libs/utils/src/lib/*
@common/interfaces/*       -> libs/interfaces/src/lib/*
@common/interceptors/*     -> libs/interceptor/src/lib/*
```

## Key Patterns

### Response Format

Tất cả API response đều wrap trong `ResponseDto<T>`:

```typescript
{ message: HTTP_MESSAGE, data: T, processId: string, statusCode: HttpStatus, duration: number }
```

Controller trả về `new ResponseDto({ data: result })`, interceptor tự thêm `processId` và `duration`.

### Interceptor Pattern

- `LoggerInterceptor` (outer): generate processId, log request/response
- `ExceptionInterceptor` (inner): enrich success response, format error response
- Thứ tự đăng ký trong `providers` quan trọng: Logger trước, Exception sau

### Configuration

- Mỗi app có class `Configuration` extends `BaseConfiguration`
- Dùng `class-validator` để validate env vars khi bootstrap
- Load qua `ConfigModule.forRoot({ load: [() => configuration] })`

## Common Commands

```bash
nx serve bff              # Chạy BFF dev server
nx serve e-invoice        # Chạy e-invoice dev server
nx run-many -t serve      # Chạy tất cả apps
nx test <project>         # Chạy unit tests
nx lint <project>         # Chạy ESLint
nx reset                  # Reset NX cache
```

## Commit Convention

Format: `<type>/#<scope>: <subject>`
Ví dụ: `feat/#bff: add configuration`, `fix/#auth: handle token expiry`

Types: feat, fix, docs, style, refactor, test, chore, revert
Enforced bởi commitlint + husky pre-commit hooks.

## Tech Stack

- NX 22.6.3, NestJS 11, TypeScript 5.9
- class-validator + class-transformer (validation)
- Swagger (@nestjs/swagger)
- Jest 30 (testing), ESLint 9 + Prettier (linting)
- Husky + lint-staged (pre-commit)
- UUID v13 (process tracking)
