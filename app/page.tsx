export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          POS Manager
        </h1>
        <p className="text-xl text-center text-gray-600 dark:text-gray-400">
          풋살 동호회 운영 관리 시스템
        </p>
        <div className="mt-12 grid gap-4 text-center lg:grid-cols-3">
          <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
            <h2 className="mb-3 text-2xl font-semibold">
              경기 일정
            </h2>
            <p className="m-0 max-w-[30ch] text-sm opacity-50">
              경기 일정을 관리하고 참석 여부를 확인합니다
            </p>
          </div>
          <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
            <h2 className="mb-3 text-2xl font-semibold">
              경기 기록
            </h2>
            <p className="m-0 max-w-[30ch] text-sm opacity-50">
              골, 어시스트 등 개인별 경기 기록을 관리합니다
            </p>
          </div>
          <div className="group rounded-lg border border-transparent px-5 py-4 transition-colors hover:border-gray-300 hover:bg-gray-100 hover:dark:border-neutral-700 hover:dark:bg-neutral-800/30">
            <h2 className="mb-3 text-2xl font-semibold">
              회비 관리
            </h2>
            <p className="m-0 max-w-[30ch] text-sm opacity-50">
              월별/분기별 회비 납부 현황을 관리합니다
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}