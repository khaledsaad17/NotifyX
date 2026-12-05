import { IsEmail, IsIn, IsObject, MaxLength } from 'class-validator';

export class SendEmailDto {
  @IsEmail()
  @MaxLength(254)
  to!: string;

  @IsIn(['welcome','forget-password'])
  templateKey!: string;

  @IsObject()
  variables!: Record<string, string>;
}
