// الملف دا فايدته اني بعد م اخلص ال auth بتاع المشروع وادخل علي ال controller انا مش محتاج غير ال id , name بتوع المشروع بس منغير ال apiKey

import type { Request } from 'express';

export interface projectContext {
  id: string;
  name: string;
}

export type ProjectRequest = Request & {
  project?: projectContext;
};
