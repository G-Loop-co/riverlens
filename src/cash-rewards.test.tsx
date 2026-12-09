// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Overview } from "./components/Overview";
import type { Report, Request } from "./types";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function delayedFetch() {
  const requests: {
    body: Request;
    resolve: (response: Response) => void;
    reject: (error: Error) => void;
  }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(
      (_url, options) =>
        new Promise<Response>((resolve, reject) => {
          requests.push({ body: JSON.parse(options.body), resolve, reject });
        }),
    ),
  );
  return requests;
}

function respond(
  request: ReturnType<typeof delayedFetch>[number],
  result: unknown,
) {
  request.resolve({ ok: true, json: async () => ({ result }) } as Response);
}

function report(rewards = false): Report {
  return {
    groups_truncated: false,
    hands: 10,
    net: "-0.87",
    currency: "USD",
    net_bb: 4,
    bb100: 40,
    sd: "-1",
    nsd: "0.13",
    adjusted: "1.00",
    cash_rewards: {
      rakeback: rewards ? "1.50" : "0.00",
      jackpot: rewards ? "2.50" : "0.00",
      activity: rewards ? "0.50" : "0.00",
      total: rewards ? "4.50" : "0.00",
      actual_cash_profit: rewards ? "3.63" : "-0.87",
      scope_ready: true,
      reason: null,
      profile: "natural8-hero",
      profile_count: 1,
      entries: rewards
        ? [
            {
              id: 1,
              date: "2026-12-09",
              rakeback: "1.50",
              jackpot: "2.50",
              activity: "0.50",
              total: "4.50",
              note: "Rewards",
            },
          ]
        : [],
    },
    stats: [],
    groups: [],
    coverage: { valid: 10, quarantined: 0 },
    ev: { complete: 0, pending: 0, excluded: 0, reasons: {} },
    stats_version: "test",
  };
}

describe("cash reward accounting", () => {
  it("records the three reward categories and adds them once to hand net", async () => {
    const requests = delayedFetch();
    render(
      <Overview
        filter={{ currency: "USD" }}
        revision={0}
        drill={vi.fn()}
        onImport={vi.fn()}
        hasHands
        issueOnly={false}
        showIssues={vi.fn()}
        clearFilters={vi.fn()}
        compare={null}
        setCompare={vi.fn()}
      />,
    );
    await act(async () => respond(requests[0], report()));

    expect(
      document.querySelector(".main-metric > span")?.textContent,
    ).toContain("牌局盈虧");
    expect(screen.getByText("實際現金收益")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("返水"), {
      target: { value: "1.50" },
    });
    fireEvent.change(screen.getByLabelText("Jackpot"), {
      target: { value: "2.50" },
    });
    fireEvent.change(screen.getByLabelText("活動"), {
      target: { value: "0.50" },
    });
    fireEvent.change(screen.getByLabelText("備註（可選）"), {
      target: { value: "Rewards" },
    });
    fireEvent.click(screen.getByRole("button", { name: "記錄獎勵" }));

    await waitFor(() =>
      expect(requests.some(({ body }) => body.op === "add_cash_reward")).toBe(
        true,
      ),
    );
    const add = requests.find(({ body }) => body.op === "add_cash_reward")!;
    expect(add.body).toMatchObject({
      op: "add_cash_reward",
      profile: "natural8-hero",
      currency: "USD",
      rakeback: "1.50",
      jackpot: "2.50",
      activity: "0.50",
      note: "Rewards",
    });
    await act(async () => respond(add, { id: 1 }));
    await waitFor(() => expect(requests.at(-1)?.body.op).toBe("overview"));
    await act(async () => respond(requests.at(-1)!, report(true)));

    expect(
      screen.getByText("實際現金收益").parentElement?.textContent,
    ).toContain("3.63");
  });
});
