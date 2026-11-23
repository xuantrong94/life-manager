import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/auth-form";
import { safeNext } from "@/features/auth/logic";

async function Form({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <AuthForm mode="register" next={safeNext(next)} />;
}

export default function Page(props: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense>
      <Form searchParams={props.searchParams} />
    </Suspense>
  );
}
