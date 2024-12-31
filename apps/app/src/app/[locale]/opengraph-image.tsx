import { ImageResponse } from "next/og";
import React from "react";

export const runtime = "edge";
export const alt = "llml - Production ready starter";
export const size = {
  width: 1200,
  height: 675,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        height: "100%",
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        letterSpacing: "-.02em",
        fontWeight: 800,
        background: "white",
      }}
    >
      <div
        style={{
          left: 42,
          top: 42,
          position: "absolute",
          display: "flex",
          alignItems: "center",
        }}
      >
        <span
          style={{
            width: 32,
            height: 32,
            background: "black",
          }}
        />
        <span
          style={{
            marginLeft: 10,
            fontSize: 25,
          }}
        >
          llml-app.vercel.app - Production ready starter
        </span>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          padding: "40px 80px",
          margin: "0 42px",
          fontSize: 50,
          fontWeight: 800,
          width: "auto",
          maxWidth: 650,
          textAlign: "center",
          backgroundColor: "black",
          color: "white",
          lineHeight: 1.4,
        }}
      >
        Turborepo Starter. All Included. For You.
      </div>
    </div>,
  );
}
