import LogicSaaSApp from "@/components/LogicSaaSApp";

export default function Home() {
  return (
    <>
      <LogicSaaSApp />
      <p className="text-xs text-gray-500 p-4">
        API health: <a className="underline" href="/api/healthz">/api/healthz</a>
      </p>
    </>
  );
}
