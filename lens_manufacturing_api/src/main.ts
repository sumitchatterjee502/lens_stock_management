import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { seedAdmin } from './database/seeders/seed-admin';
import { seedPermissions } from './database/seeders/seed-permissions';
import { ActivityLogInterceptor } from './common/interceptors/activity-log.interceptor';
import { ActivityLogsService } from './admin/activity-logs/activity-logs.service';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Serve static files from uploads directory
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Register global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Register global interceptors
  const activityLogsService = app.get(ActivityLogsService);
  app.useGlobalInterceptors(
    new ActivityLogInterceptor(activityLogsService),
    new ResponseInterceptor(),
  );

  // Seed default admin and permissions (only if not exists)
  await seedAdmin();
  await seedPermissions();

  const config = app.get(ConfigService);
  const port = config.get<number>('port') || 3000;
  await app.listen(port);

  // Log available routes
  const server = app.getHttpAdapter().getInstance();
  const router = server._router || server.router;

  if (router && router.stack) {
    const availableRoutes = router.stack
      .map((layer: any) => {
        if (layer.route) {
          return {
            path: layer.route?.path,
            method: layer.route?.stack[0]?.method?.toUpperCase(),
          };
        }
      })
      .filter((item: any) => item !== undefined);

    console.log('📍 Available routes:', availableRoutes);
  }

  console.log(`🚀 Server running on http://localhost:${port}`);
}

bootstrap();
