// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { HashRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRpc } from "./api";
import App from "./App";
import { HandsView } from "./components/HandsView";
import { Overview } from "./components/Overview";
import { Field } from "./components/UI";
import { readFilter, writePreference } from "./preferences";
import type { HandPage, HandRow, Report, Request } from "./types";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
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
const row = (id: number, position: string): HandRow => ({
  id,
  hand_id: `SYN${id}`,
  played_at: 1788192000 + id,
  date: "2026-09-01",
  position,
  hand_class: "AA",
  net: "0.12",
  net_bb: 6,
  stakes: "0.01/0.02",
  pot_type: "SRP",
  game: "Cash",
  status: "valid",
  ev_status: "not_applicable",
  reviewed: false,
  sort_value: id,
});
const report = (rakeback = "0"): Report => ({
  groups_truncated: false,
  hands: 2,
  net: "0.10",
  currency: "USD",
  net_bb: 5,
  bb100: 250,
  sd: "0.06",
  nsd: "0.04",
  adjusted: "0.10",
  economics: {
    personal_rake: "0.03",
    personal_jackpot: "0.01",
    rakeback,
    net_after_rakeback: rakeback === "0" ? "0.10" : "0.20",
    scope_ready: true,
    reason: null,
    profile: "natural8-hero",
    profile_count: 1,
    entries:
      rakeback === "0"
        ? []
        : [{ id: 1, date: "2026-12-09", amount: rakeback, note: "Gems" }],
  },
  stats: [],
  groups: [],
  coverage: { valid: 2, quarantined: 0 },
  ev: { complete: 0, pending: 0, excluded: 0, reasons: {} },
  stats_version: "test",
});

describe("UI request and storage regressions", () => {
  it("records realized rakeback and shows the post-rakeback result", async () => {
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
    expect(screen.getByText("個人抽水（估算）")).toBeTruthy();
    expect(screen.getByText("Jackpot 費（估算）")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("實收金額"), {
      target: { value: "0.10" },
    });
    fireEvent.change(screen.getByLabelText("備註（可選）"), {
      target: { value: "Gems" },
    });
    fireEvent.click(screen.getByRole("button", { name: "記錄返水" }));
    await waitFor(() =>
      expect(requests.some(({ body }) => body.op === "add_rakeback")).toBe(
        true,
      ),
    );
    const add = requests.find(({ body }) => body.op === "add_rakeback")!;
    expect(add.body).toMatchObject({
      op: "add_rakeback",
      profile: "natural8-hero",
      currency: "USD",
      amount: "0.10",
      note: "Gems",
    });
    await act(async () => respond(add, { id: 1, amount: "0.1" }));
    await waitFor(() => expect(requests.at(-1)?.body.op).toBe("overview"));
    await act(async () => respond(requests.at(-1)!, report("0.10")));
    expect(screen.getByText("返水後淨收益")).toBeTruthy();
    expect(
      screen.getByText("返水後淨收益").parentElement?.textContent,
    ).toContain("0.20");
  });

  it("switches tournaments to chips and restores a cash currency when selecting cash", async () => {
    const requests = delayedFetch();
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    render(
      <HashRouter>
        <App />
      </HashRouter>,
    );
    const game = screen.getByRole("combobox", { name: "牌局類型" });
    fireEvent.change(game, { target: { value: "Tournament" } });
    await waitFor(() =>
      expect(
        requests.some(
          ({ body }) =>
            body.op === "overview" &&
            body.filter?.game === "Tournament" &&
            body.filter.currency === "CHIPS",
        ),
      ).toBe(true),
    );
    expect(
      (screen.getByRole("combobox", { name: "幣別篩選" }) as HTMLSelectElement)
        .value,
    ).toBe("CHIPS");
    expect(readFilter()).toMatchObject({
      game: "Tournament",
      currency: "CHIPS",
    });
    fireEvent.change(game, { target: { value: "Cash" } });
    expect(
      (screen.getByRole("combobox", { name: "幣別篩選" }) as HTMLSelectElement)
        .value,
    ).toBe("USD");
    expect(readFilter()).toMatchObject({ game: "Cash", currency: "USD" });
  });
  it("keeps field help separate from its accessible name", () => {
    render(
      <Field label="標籤" help="以逗號分隔">
        <input />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "標籤" });
    expect(
      document.getElementById(input.getAttribute("aria-describedby")!)
        ?.textContent,
    ).toBe("以逗號分隔");
  });
  it("hides the previous query immediately and ignores a late response", async () => {
    const requests = delayedFetch();
    const { result, rerender } = renderHook(
      ({ position }) =>
        useRpc<{ hands: number }>({ op: "overview", filter: { position } }),
      { initialProps: { position: "BTN" } },
    );
    await act(async () => respond(requests[0], { hands: 10 }));
    expect(result.current.data?.hands).toBe(10);
    rerender({ position: "SB" });
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(true);
    rerender({ position: "BB" });
    await act(async () => respond(requests[2], { hands: 20 }));
    await act(async () => respond(requests[1], { hands: 99 }));
    expect(result.current.data?.hands).toBe(20);
  });

  it("removes cached results after a refresh error", async () => {
    const requests = delayedFetch();
    const { result, rerender } = renderHook(
      ({ revision }) =>
        useRpc<{ hands: number }>({ op: "overview", filter: {} }, revision),
      { initialProps: { revision: 0 } },
    );
    await act(async () => respond(requests[0], { hands: 10 }));
    rerender({ revision: 1 });
    await act(async () => requests[1].reject(new Error("engine unavailable")));
    expect(result.current.error).toBe("engine unavailable");
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("does not append an old page after the user switches filters", async () => {
    const requests = delayedFetch();
    const props = { revision: 0, open: vi.fn(), notify: vi.fn() };
    const { rerender } = render(
      <HandsView {...props} filter={{ position: "BTN" }} />,
    );
    await act(async () =>
      respond(requests[0], {
        rows: [row(1, "BTN")],
        next_cursor: { id: 1, value: 1 },
      } satisfies HandPage),
    );
    fireEvent.click(screen.getByRole("button", { name: "載入更多" }));
    rerender(<HandsView {...props} filter={{ position: "BB" }} />);
    expect(screen.queryByText("#SYN1")).toBeNull();
    await act(async () =>
      respond(requests[2], { rows: [row(3, "BB")], next_cursor: null }),
    );
    await act(async () =>
      respond(requests[1], { rows: [row(2, "BTN")], next_cursor: null }),
    );
    expect(screen.queryByText("#SYN2")).toBeNull();
    expect(screen.getByText("#SYN3")).toBeTruthy();
  });

  it("switches hand review profit between currency and BB", async () => {
    const requests = delayedFetch();
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    render(
      <HandsView
        filter={{ position: "BTN" }}
        open={vi.fn()}
        notify={vi.fn()}
        revision={0}
      />,
    );
    await act(async () =>
      respond(requests[0], {
        rows: [row(1, "BTN")],
        next_cursor: null,
      } satisfies HandPage),
    );
    expect(screen.getByText("USD")).toBeTruthy();
    expect(
      screen.getByText((_, element) => element?.textContent === "+0.12"),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: "顯示 BB" }));
    expect(screen.queryByText("USD")).toBeNull();
    expect(
      screen.queryByText((_, element) => element?.textContent === "+0.12"),
    ).toBeNull();
    expect(
      screen.getAllByText((_, element) => element?.textContent === "+6.0")
        .length,
    ).toBeGreaterThan(0);
    expect(storage.get("riverlens-show-bb")).toBe("true");
  });

  it("keeps checkbox keyboard input separate from opening a hand and catches export dialog errors", async () => {
    const requests = delayedFetch();
    const open = vi.fn();
    render(<HandsView revision={0} open={open} notify={vi.fn()} filter={{}} />);
    await act(async () =>
      respond(requests[0], { rows: [row(1, "BTN")], next_cursor: null }),
    );
    fireEvent.keyDown(screen.getByRole("checkbox", { name: "選取 SYN1" }), {
      key: "Enter",
    });
    expect(open).not.toHaveBeenCalled();
    vi.spyOn(window, "prompt").mockImplementation(() => {
      throw new Error("dialog unavailable");
    });
    fireEvent.click(screen.getByRole("button", { name: "CSV" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "dialog unavailable",
      ),
    );
    expect(
      (screen.getByRole("button", { name: "CSV" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
  });

  it("recovers from invalid saved filters and storage being disabled", () => {
    let saved = "null";
    vi.stubGlobal("localStorage", {
      getItem: () => saved,
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readFilter()).toEqual({});
    saved =
      '{"position":"BTN","reviewed":false,"stack_min":-1,"unknown":"value"}';
    expect(readFilter()).toEqual({ position: "BTN", reviewed: false });
    expect(() => writePreference("riverlens-filter", "{}")).not.toThrow();
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readFilter()).toEqual({});
  });

  it("applies a database saved filter without null chips while retaining false and zero", async () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    const requests = delayedFetch();
    render(
      <HashRouter>
        <App />
      </HashRouter>,
    );
    const savedRequest = requests.find(
      (request) => request.body.op === "saved_filters",
    )!;
    await act(async () =>
      respond(savedRequest, [
        {
          id: 1,
          name: "Audit BB",
          filter: {
            position: "BB",
            reviewed: false,
            stack_min: 0,
            game: null,
            session: null,
            tag: null,
            date_from: null,
          },
        },
      ]),
    );
    fireEvent.change(screen.getByRole("combobox", { name: "已儲存篩選" }), {
      target: { value: "1" },
    });
    expect(screen.getByRole("button", { name: "位置: BB" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /進階篩選/ }).textContent).toBe(
      "進階篩選3",
    );
    expect(document.querySelector(".filter-chips")?.textContent).not.toContain(
      "null",
    );
    expect(JSON.parse(localStorage.getItem("riverlens-filter")!)).toEqual({
      currency: "USD",
      position: "BB",
      reviewed: false,
      stack_min: 0,
    });
    fireEvent.click(screen.getByRole("button", { name: "位置: BB" }));
    expect(screen.queryByRole("button", { name: "位置: BB" })).toBeNull();
    expect(JSON.parse(localStorage.getItem("riverlens-filter")!)).toEqual({
      currency: "USD",
      reviewed: false,
      stack_min: 0,
    });
  });
});
