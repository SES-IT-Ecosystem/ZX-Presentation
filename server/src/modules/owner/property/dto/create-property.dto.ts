import { IsString, IsNumber } from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  title!: string;

  @IsString()
  location!: string;

  @IsNumber()
  price!: number;

  @IsString()
  type!: string;
}
