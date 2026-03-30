import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting professional seed with Faker...');

  // 1. Roles
  const roles = await Promise.all([
    prisma.rol.upsert({ where: { NombreRol: 'Admin' }, update: {}, create: { NombreRol: 'Admin', Descripcion: 'Administrador' } }),
    prisma.rol.upsert({ where: { NombreRol: 'Jefe Directo' }, update: {}, create: { NombreRol: 'Jefe Directo', Descripcion: 'Jefe de área' } }),
    prisma.rol.upsert({ where: { NombreRol: 'Colaborador' }, update: {}, create: { NombreRol: 'Colaborador', Descripcion: 'Empleado' } }),
  ]);

  const adminRole = roles.find(r => r.NombreRol === 'Admin')!;
  const jefeRole = roles.find(r => r.NombreRol === 'Jefe Directo')!;
  const colaboradorRole = roles.find(r => r.NombreRol === 'Colaborador')!;

  // 2. Ubicación: ESPOCH Riobamba
  const espoch = await prisma.ubicacion.upsert({
    where: { CodigoUbicacion: 'ESPOCH-RIOBAMBA' },
    update: {},
    create: {
      CodigoUbicacion: 'ESPOCH-RIOBAMBA',
      Direccion: 'Panamericana Sur km 1 1/2, Riobamba',
      Latitud: -1.6587,
      Longitud: -78.6772,
      RadioPermitido: 300,
      Sede: 'Riobamba',
      Estado: true,
    },
  });

  console.log('✅ Ubicación ESPOCH creada.');

  // 3. Usuarios Base (Fijos para Login)
  const admin = await prisma.usuario.upsert({
    where: { CorreoInstitucional: 'admin@empresa.com' },
    update: {},
    create: { NombreCompleto: 'Admin ESPOCH', CorreoInstitucional: 'admin@empresa.com', IdRol: adminRole.IdRol }
  });

  const jefe = await prisma.usuario.upsert({
    where: { CorreoInstitucional: 'jefe@empresa.com' },
    update: {},
    create: { NombreCompleto: 'Ing. Jefe de Área', CorreoInstitucional: 'jefe@empresa.com', IdRol: jefeRole.IdRol }
  });

  await prisma.usuario.upsert({
    where: { CorreoInstitucional: 'colaborador@empresa.com' },
    update: {},
    create: { NombreCompleto: 'Estudiante Colaborador', CorreoInstitucional: 'colaborador@empresa.com', IdRol: colaboradorRole.IdRol, IdJefeDirecto: jefe.IdUsuario }
  });

  // 4. Generar 10 usuarios extra con Faker
  console.log('👥 Generando usuarios adicionales...');
  for (let i = 0; i < 10; i++) {
    await prisma.usuario.create({
      data: {
        NombreCompleto: faker.person.fullName(),
        CorreoInstitucional: faker.internet.email().toLowerCase(),
        IdRol: colaboradorRole.IdRol,
        IdJefeDirecto: jefe.IdUsuario,
        Estado: true
      }
    });
  }

  // 5. Horarios
  await prisma.horario.upsert({
    where: { IdHorario: 1 },
    update: {},
    create: { NombreHorario: 'Jornada Completa', HoraInicio: new Date('2024-01-01T08:00:00'), HoraFin: new Date('2024-01-01T17:00:00') }
  });

  console.log('🎉 Seed con Faker completado!');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
