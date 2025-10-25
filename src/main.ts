import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
   const app = await NestFactory.create(AppModule);
   app.enableCors();

   const config = new DocumentBuilder()
      .setTitle('API FMO')
      .setDescription('Documentação da API de Usuários e Posts')
      .setVersion('1.0')
      .build();
   const document = SwaggerModule.createDocument(app, config);
   SwaggerModule.setup('swagger', app, document);

   await app.listen(process.env.PORT ?? 1411);
}
bootstrap();
