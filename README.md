# Country Currency & Exchange API

A RESTful API built with NestJS that fetches country data with currency exchange rates, stores it in MySQL, and provides CRUD operations.

## Features

- Fetch and cache country data from external APIs
- Store country information with exchange rates in MySQL
- Calculate estimated GDP based on population and exchange rates
- Generate summary images with top countries
- Filter and sort countries by region, currency, and GDP
- Full Swagger/OpenAPI documentation
- Comprehensive error handling

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Installation

1. Clone the repository:

```bash
git clone https://github.com/darionnuel/country-currency-api.git
cd country-currency-api
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory with `.env.example`

4. Create the MySQL database:

```sql
CREATE DATABASE countries_db;
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

The application will be available at:

- API: `http://localhost:3000`
- Swagger Documentation: `http://localhost:3000/api`

## API Endpoints

### POST /countries/refresh

Fetch all countries and exchange rates from external APIs and cache them in the database.

**Response:**

```json
{
  "message": "Countries refreshed successfully"
}
```

### GET /countries

Get all countries with optional filters and sorting.

**Query Parameters:**

- `region` - Filter by region (e.g., `Africa`, `Europe`)
- `currency` - Filter by currency code (e.g., `NGN`, `USD`)
- `sort` - Sort by GDP (`gdp_desc` or `gdp_asc`)

**Example:**

```
GET /countries?region=Africa&sort=gdp_desc
```

**Response:**

```json
[
  {
    "id": 1,
    "name": "Nigeria",
    "capital": "Abuja",
    "region": "Africa",
    "population": 206139589,
    "currency_code": "NGN",
    "exchange_rate": 1600.23,
    "estimated_gdp": 25767448125.2,
    "flag_url": "https://flagcdn.com/ng.svg",
    "last_refreshed_at": "2025-10-22T18:00:00Z"
  }
]
```

### GET /countries/:name

Get a specific country by name.

**Response:**

```json
{
  "id": 1,
  "name": "Nigeria",
  "capital": "Abuja",
  "region": "Africa",
  "population": 206139589,
  "currency_code": "NGN",
  "exchange_rate": 1600.23,
  "estimated_gdp": 25767448125.2,
  "flag_url": "https://flagcdn.com/ng.svg",
  "last_refreshed_at": "2025-10-22T18:00:00Z"
}
```

### DELETE /countries/:name

Delete a country by name.

**Response:**

```json
{
  "message": "Country deleted successfully"
}
```

### GET /countries/status

Get API status including total countries and last refresh timestamp.

**Response:**

```json
{
  "total_countries": 250,
  "last_refreshed_at": "2025-10-22T18:00:00Z"
}
```

### GET /countries/image

Get the generated summary image showing top 5 countries by GDP.

**Response:** PNG image file

## Data Model

### Country Entity

| Field             | Type     | Required | Description               |
| ----------------- | -------- | -------- | ------------------------- |
| id                | number   | auto     | Primary key               |
| name              | string   | yes      | Country name              |
| capital           | string   | no       | Capital city              |
| region            | string   | no       | Geographic region         |
| population        | number   | yes      | Population count          |
| currency_code     | string   | yes      | Currency code (e.g., NGN) |
| exchange_rate     | number   | yes      | Exchange rate to USD      |
| estimated_gdp     | number   | computed | Estimated GDP             |
| flag_url          | string   | no       | Flag image URL            |
| last_refreshed_at | datetime | auto     | Last refresh timestamp    |

## Currency Handling

- If a country has multiple currencies, only the first one is stored
- If no currency is available, `currency_code` and `exchange_rate` are set to null
- If currency is not found in exchange rates API, `exchange_rate` is set to null
- Estimated GDP calculation: `population × random(1000-2000) ÷ exchange_rate`

## Error Responses

### 400 Bad Request

```json
{
  "error": "Validation failed",
  "details": {
    "currency_code": "is required"
  }
}
```

### 404 Not Found

```json
{
  "error": "Country not found"
}
```

### 503 Service Unavailable

```json
{
  "error": "External data source unavailable",
  "details": "Could not fetch data from [API name]"
}
```

## External APIs Used

- **Countries API:** https://restcountries.com/v2/all
- **Exchange Rates API:** https://open.er-api.com/v6/latest/USD

## Project Structure

```
.
├── eslint.config.mjs
├── nest-cli.json
├── package-lock.json
├── package.json
├── src
│   ├── app.module.ts
│   ├── countries
│   │   ├── countries.controller.ts
│   │   ├── countries.module.ts
│   │   ├── countries.service.ts
│   │   ├── dto
│   │   │   ├── country-response.dto.ts
│   │   │   ├── delete-response.dto.ts
│   │   │   ├── error-response.dto.ts
│   │   │   ├── refresh-response.dto.ts
│   │   │   └── status-response.dto.ts
│   │   └── entities
│   │       └── country.entity.ts
│   └── main.ts
├── tsconfig.build.json
├── tsconfig.json
├── cache/
│   └──summary.png (generated)
```

## Technologies Used

- **NestJS** - Progressive Node.js framework
- **TypeORM** - ORM for TypeScript and JavaScript
- **MySQL** - Relational database
- **Swagger** - API documentation
- **Axios** - HTTP client
- **Canvas** - Image generation
