/*
 * Copyright (c) 2026 Your Name
 * SPDX-License-Identifier: Apache-2.0
 */

`default_nettype none

// My first chip: an 8-bit counter.
// Switch ui_in[0] on and it counts up by 1 on every clock edge.
// Its value is shown on the 8 output pins uo_out.
module tt_um_example (
    input  wire [7:0] ui_in,    // 8 input pins
    output wire [7:0] uo_out,   // 8 output pins
    input  wire [7:0] uio_in,   // 8 in/out pins (not used here)
    output wire [7:0] uio_out,
    output wire [7:0] uio_oe,
    input  wire       ena,      // always 1, ignore it
    input  wire       clk,      // clock
    input  wire       rst_n     // reset: 0 = reset
);

  reg [7:0] count;              // 8 flip-flops that remember the count

  always @(posedge clk) begin
    if (!rst_n)
      count <= 8'd0;            // reset: back to 0
    else if (ui_in[0])
      count <= count + 8'd1;    // count up by 1
  end

  assign uo_out  = count;       // show the count on the output pins
  assign uio_out = 0;           // the in/out pins are not used
  assign uio_oe  = 0;

  // tell the tools the unused inputs are unused on purpose
  wire _unused = &{ena, ui_in[7:1], uio_in, 1'b0};

endmodule
