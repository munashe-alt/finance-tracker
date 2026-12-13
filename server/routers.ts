import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createFinanceEntry, deleteFinanceEntry, listFinanceEntries, updateFinanceEntry } from "./db";

const entryInput = z.object({
  type: z.enum(["added", "spent"]),
  amountCents: z.number().int().positive().max(1_000_000_000),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().trim().max(160).optional().nullable(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  finance: router({
    list: protectedProcedure.query(({ ctx }) => listFinanceEntries(ctx.user.id)),
    create: protectedProcedure.input(entryInput).mutation(({ ctx, input }) => createFinanceEntry({ ...input, userId: ctx.user.id })),
    update: protectedProcedure.input(z.object({ id: z.number().int().positive(), data: entryInput })).mutation(({ ctx, input }) => updateFinanceEntry(input.id, ctx.user.id, { ...input.data, userId: ctx.user.id })),
    remove: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ ctx, input }) => deleteFinanceEntry(input.id, ctx.user.id).then(() => ({ success: true }))),
  }),
});

export type AppRouter = typeof appRouter;
