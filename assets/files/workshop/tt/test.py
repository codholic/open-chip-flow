# SPDX-FileCopyrightText: © 2024 Tiny Tapeout
# SPDX-License-Identifier: Apache-2.0

import cocotb
from cocotb.clock import Clock
from cocotb.triggers import ClockCycles, FallingEdge


@cocotb.test()
async def test_counter(dut):
    # 100 kHz clock
    cocotb.start_soon(Clock(dut.clk, 10, unit="us").start())

    # Reset for 5 clocks
    await FallingEdge(dut.clk)
    dut.ena.value = 1
    dut.ui_in.value = 0
    dut.uio_in.value = 0
    dut.rst_n.value = 0
    await ClockCycles(dut.clk, 5)
    await FallingEdge(dut.clk)
    assert dut.uo_out.value == 0, "after reset the count should be 0"

    # Switch on ui_in[0]: count 10 clocks
    dut.rst_n.value = 1
    dut.ui_in.value = 1
    await ClockCycles(dut.clk, 10)
    await FallingEdge(dut.clk)
    dut._log.info(f"count = {int(dut.uo_out.value)}")
    assert dut.uo_out.value == 10, "after 10 clocks the count should be 10"

    # Switch off ui_in[0]: the count must stay
    dut.ui_in.value = 0
    await ClockCycles(dut.clk, 5)
    await FallingEdge(dut.clk)
    assert dut.uo_out.value == 10, "with ui_in[0] = 0 the count should hold"
