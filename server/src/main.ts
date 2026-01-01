import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS 설정 (웹/모바일에서 접근 가능하도록)
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:19006'],
    credentials: true,
  });

  // Validation 파이프 전역 설정
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Swagger 설정
  const config = new DocumentBuilder()
    .setTitle('아파트 출입통제 시스템 API')
    .setDescription('거주자 인증 및 디바이스 관리 기반 출입통제 시스템')
    .setVersion('1.0')
    .addTag('users', '사용자 관리')
    .addTag('residency-verification', '거주 인증')
    .addTag('device', '디바이스 관리')
    .addTag('entry-token', '출입 토큰')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: '아파트 출입통제 API 문서',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 서버가 http://localhost:${port} 에서 실행 중입니다`);
  console.log(`📚 API 문서: http://localhost:${port}/api`);
}
bootstrap();
