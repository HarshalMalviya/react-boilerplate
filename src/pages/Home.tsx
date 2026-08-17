import Button from "@/components/common/Button";

const Home = () => {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
        React + TypeScript + Tailwind Boilerplate
      </h1>
      <p className="mt-4 text-gray-600">
        Edit <code className="rounded bg-gray-100 px-1.5 py-0.5">src/pages/Home.tsx</code> and save to get started.
      </p>
      <div className="mt-6">
        <Button onClick={() => alert("It works!")}>Click me</Button>
      </div>
    </div>
  );
};

export default Home;
