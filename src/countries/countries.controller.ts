import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
  Res,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiProduces,
} from '@nestjs/swagger';
import { Response } from 'express';
import { CountriesService } from './countries.service';
import { CountryResponseDto } from './dto/country-response.dto';
import { StatusResponseDto } from './dto/status-response.dto';
import { ErrorResponseDto } from './dto/error-response.dto';
import { RefreshResponseDto } from './dto/refresh-response.dto';
import { DeleteResponseDto } from './dto/delete-response.dto';

@ApiTags('countries')
@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh country data',
    description:
      'Fetches all countries from external API (restcountries.com), retrieves exchange rates from open.er-api.com, calculates estimated GDP, and caches everything in the database. Also generates a summary image with top 5 countries by GDP.',
  })
  @ApiResponse({
    status: 200,
    description: 'Countries refreshed successfully',
    type: RefreshResponseDto,
  })
  @ApiResponse({
    status: 503,
    description:
      'External API unavailable - could not fetch data from restcountries.com or open.er-api.com',
    type: ErrorResponseDto,
    example: {
      error: 'External data source unavailable',
      details: 'Could not fetch data from restcountries.com',
    },
  })
  async refresh(): Promise<RefreshResponseDto> {
    try {
      await this.countriesService.refreshCountries();
      return { message: 'Countries refreshed successfully' };
    } catch (error) {
      throw new ServiceUnavailableException({
        error: 'External data source unavailable',
        details: error.message,
      });
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Get all countries',
    description:
      'Returns all countries from the database with optional filtering by region or currency code, and sorting by GDP',
  })
  @ApiQuery({
    name: 'region',
    required: false,
    description: 'Filter countries by region (e.g., Africa, Europe, Asia)',
    example: 'Africa',
  })
  @ApiQuery({
    name: 'currency',
    required: false,
    description: 'Filter countries by currency code (e.g., NGN, USD, GBP)',
    example: 'NGN',
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    description: 'Sort countries by estimated GDP (gdp_desc for descending, gdp_asc for ascending)',
    enum: ['gdp_desc', 'gdp_asc'],
    example: 'gdp_desc',
  })
  @ApiResponse({
    status: 200,
    description: 'List of countries matching the filter criteria',
    type: [CountryResponseDto],
  })
  async findAll(
    @Query('region') region?: string,
    @Query('currency') currency?: string,
    @Query('sort') sort?: string,
  ): Promise<CountryResponseDto[]> {
    return this.countriesService.findAll(region, currency, sort);
  }

  @Get('image')
  @ApiOperation({
    summary: 'Get summary image',
    description:
      'Returns a PNG image showing total countries, top 5 countries by estimated GDP, and last refresh timestamp. Image is generated during the refresh operation.',
  })
  @ApiProduces('image/png')
  @ApiResponse({
    status: 200,
    description: 'Summary image (PNG format)',
    content: {
      'image/png': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Image not found - run /countries/refresh first to generate the image',
    type: ErrorResponseDto,
    example: {
      error: 'Summary image not found',
    },
  })
  async getImage(@Res() res: Response) {
    const imagePath = await this.countriesService.getImagePath();
    if (!imagePath) {
      return res.status(404).json({ error: 'Summary image not found' });
    }
    return res.sendFile(imagePath);
  }

  @Get('status')
  @ApiTags('status')
  @ApiOperation({
    summary: 'Get API status',
    description:
      'Returns the total number of countries in the database and the timestamp of the last data refresh',
  })
  @ApiResponse({
    status: 200,
    description: 'API status information',
    type: StatusResponseDto,
  })
  async getStatus(): Promise<StatusResponseDto> {
    return this.countriesService.getStatus();
  }

  @Get(':name')
  @ApiOperation({
    summary: 'Get country by name',
    description: 'Returns detailed information about a specific country by its name',
  })
  @ApiParam({
    name: 'name',
    description: 'Country name (case-sensitive)',
    example: 'Nigeria',
  })
  @ApiResponse({
    status: 200,
    description: 'Country details',
    type: CountryResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Country not found in database',
    type: ErrorResponseDto,
    example: {
      error: 'Country not found',
    },
  })
  async findOne(@Param('name') name: string): Promise<CountryResponseDto> {
    const country = await this.countriesService.findOne(name);
    if (!country) {
      throw new NotFoundException({ error: 'Country not found' });
    }
    return country;
  }

  @Delete(':name')
  @ApiOperation({
    summary: 'Delete country',
    description: 'Deletes a country record from the database by its name',
  })
  @ApiParam({
    name: 'name',
    description: 'Country name to delete',
    example: 'Nigeria',
  })
  @ApiResponse({
    status: 200,
    description: 'Country deleted successfully',
    type: DeleteResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Country not found in database',
    type: ErrorResponseDto,
    example: {
      error: 'Country not found',
    },
  })
  async remove(@Param('name') name: string): Promise<DeleteResponseDto> {
    const deleted = await this.countriesService.remove(name);
    if (!deleted) {
      throw new NotFoundException({ error: 'Country not found' });
    }
    return { message: 'Country deleted successfully' };
  }
}
