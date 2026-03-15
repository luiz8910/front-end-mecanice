import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SelectablePartCard from "@/components/quotes/SelectablePartCard";

describe("SelectablePartCard", () => {
  it("selects an unselected part and opens pricing on card click", () => {
    const onSelect = vi.fn();
    const onUnselect = vi.fn();
    const onOpenPricing = vi.fn();

    render(
      <SelectablePartCard
        partNumber="ABC-123"
        description="Pastilha dianteira"
        selected={false}
        onSelect={onSelect}
        onUnselect={onUnselect}
        onOpenPricing={onOpenPricing}
      />
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onOpenPricing).toHaveBeenCalledTimes(1);
    expect(onUnselect).not.toHaveBeenCalled();
  });

  it("opens pricing for a selected part and only unselects via the explicit control", () => {
    const onSelect = vi.fn();
    const onUnselect = vi.fn();
    const onOpenPricing = vi.fn();

    render(
      <SelectablePartCard
        partNumber="ABC-123"
        description="Pastilha dianteira"
        selected
        pricing={{ price: 199.9, availability: "IN_STOCK" }}
        onSelect={onSelect}
        onUnselect={onUnselect}
        onOpenPricing={onOpenPricing}
      />
    );

    const [cardButton, removeButton] = screen.getAllByRole("button");

    fireEvent.click(cardButton);
    expect(onOpenPricing).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onUnselect).not.toHaveBeenCalled();

    fireEvent.click(removeButton);
    expect(onUnselect).toHaveBeenCalledTimes(1);
  });
});
