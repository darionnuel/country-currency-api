import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Country } from './entities/country.entity';
import { createCanvas } from 'canvas';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CountriesService {
  private readonly cacheDir = path.join(process.cwd(), 'cache');

  constructor(
    @InjectRepository(Country)
    private countryRepository: Repository<Country>,
    private httpService: HttpService,
  ) {
    if (!fs.existsSync(this.cacheDir)) {
      fs.mkdirSync(this.cacheDir, { recursive: true });
    }
  }

  async refreshCountries(): Promise<void> {
    const countriesUrl =
      'https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies';
    const exchangeRateUrl = 'https://open.er-api.com/v6/latest/USD';

    const [countriesResponse, exchangeRateResponse] = await Promise.all([
      firstValueFrom(this.httpService.get(countriesUrl)),
      firstValueFrom(this.httpService.get(exchangeRateUrl)),
    ]);

    const countries = countriesResponse.data;
    const exchangeRates = exchangeRateResponse.data.rates;

    for (const countryData of countries) {
      const currencyCode = countryData.currencies?.[0]?.code || null;
      const exchangeRate = currencyCode ? exchangeRates[currencyCode] || null : null;

      let estimatedGdp = null;
      if (exchangeRate && countryData.population) {
        const randomMultiplier = Math.random() * (2000 - 1000) + 1000;
        estimatedGdp = (countryData.population * randomMultiplier) / exchangeRate;
      } else if (!currencyCode) {
        estimatedGdp = 0;
      }

      const existing = await this.countryRepository.findOne({
        where: { name: countryData.name },
      });

      const countryEntity = {
        name: countryData.name,
        capital: countryData.capital || null,
        region: countryData.region || null,
        population: countryData.population,
        currency_code: currencyCode,
        exchange_rate: exchangeRate,
        estimated_gdp: estimatedGdp,
        flag_url: countryData.flag || null,
        last_refreshed_at: new Date(),
      };

      if (existing) {
        await this.countryRepository.update(existing.id, countryEntity);
      } else {
        await this.countryRepository.save(countryEntity);
      }
    }

    await this.generateSummaryImage();
  }

  async findAll(region?: string, currency?: string, sort?: string): Promise<Country[]> {
    const queryBuilder = this.countryRepository.createQueryBuilder('country');

    if (region) {
      queryBuilder.andWhere('LOWER(country.region) = LOWER(:region)', { region });
    }

    if (currency) {
      queryBuilder.andWhere('LOWER(country.currency_code) = LOWER(:currency)', { currency });
    }

    if (sort === 'gdp_desc') {
      queryBuilder.orderBy('CASE WHEN country.estimated_gdp IS NULL THEN 1 ELSE 0 END', 'ASC');
      queryBuilder.addOrderBy('country.estimated_gdp', 'DESC');
    } else if (sort === 'gdp_asc') {
      queryBuilder.orderBy('CASE WHEN country.estimated_gdp IS NULL THEN 1 ELSE 0 END', 'ASC');
      queryBuilder.addOrderBy('country.estimated_gdp', 'ASC');
    }

    return queryBuilder.getMany();
  }

  async findOne(name: string): Promise<Country> {
    return this.countryRepository.findOne({
      where: { name },
    });
  }

  async remove(name: string): Promise<boolean> {
    const result = await this.countryRepository.delete({ name });
    return result.affected > 0;
  }

  async getStatus() {
    const [total, latest] = await Promise.all([
      this.countryRepository.count(),
      this.countryRepository
        .createQueryBuilder('country')
        .orderBy('country.last_refreshed_at', 'DESC')
        .getOne(),
    ]);

    return {
      total_countries: total,
      last_refreshed_at: latest?.last_refreshed_at || null,
    };
  }

  async getImagePath(): Promise<string | null> {
    const imagePath = path.join(this.cacheDir, 'summary.png');
    if (fs.existsSync(imagePath)) {
      return imagePath;
    }
    return null;
  }

  private async generateSummaryImage(): Promise<void> {
    const total = await this.countryRepository.count();
    const topCountries = await this.countryRepository.find({
      order: { estimated_gdp: 'DESC' },
      take: 5,
    });

    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 600);

    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 32px Arial';
    ctx.fillText('Country Summary Report', 50, 60);

    ctx.font = '20px Arial';
    ctx.fillText(`Total Countries: ${total}`, 50, 110);
    ctx.fillText(`Last Updated: ${new Date().toISOString()}`, 50, 140);

    ctx.font = 'bold 24px Arial';
    ctx.fillText('Top 5 Countries by GDP:', 50, 190);

    ctx.font = '18px Arial';
    topCountries.forEach((country, index) => {
      const gdp = country.estimated_gdp ? country.estimated_gdp.toLocaleString() : 'N/A';
      ctx.fillText(`${index + 1}. ${country.name}: $${gdp}`, 70, 230 + index * 40);
    });

    const buffer = canvas.toBuffer('image/png');
    const imagePath = path.join(this.cacheDir, 'summary.png');
    fs.writeFileSync(imagePath, buffer);
  }
}
