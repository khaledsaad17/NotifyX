export * from './database.module.js';
export * from './database.service.js';

export { Prisma } from './generated/prisma/client.js'; //will help us with error P2002 — Unique Constraint Violation
//وده بيحصل عند محاولة إنشاء سجل بقيمة مكررة في حقل عليه Unique Constraint
