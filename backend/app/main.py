from fastapi import FastAPI

app = FastAPI(title="Event Ticket Booking API")

@app.get("/healtha")
def health_check():
    return {"status": "ok"}