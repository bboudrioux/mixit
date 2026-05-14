import { Controller, Post, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { MatchingService, MatchingFilters } from './matching.service';
import { IsArray, IsString, IsOptional, IsBoolean, IsNumber, IsEnum } from 'class-validator';
import { Difficulty, MealType } from '@prisma/client';

class MatchDto {
  @IsArray()
  @IsString({ each: true })
  ingredientIds: string[];

  @IsOptional()
  @IsNumber()
  maxTime?: number;

  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;

  @IsOptional()
  @IsEnum(MealType)
  mealType?: MealType;

  @IsOptional()
  @IsNumber()
  servings?: number;

  @IsOptional()
  @IsBoolean()
  strict?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dietaryTags?: string[];
}

@Controller('matching')
export class MatchingController {
  constructor(private matchingService: MatchingService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async match(@Body() dto: MatchDto, @Req() req) {
    const userId = req.user?.id;
    const { ingredientIds, ...filters } = dto;
    return this.matchingService.match(ingredientIds, filters as MatchingFilters, userId);
  }
}
