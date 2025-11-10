"""Run the Menu microservice with uvicorn."""

import uvicorn

def main() -> None:
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8051,
        reload=True,
    )


if __name__ == "__main__":
    main()

