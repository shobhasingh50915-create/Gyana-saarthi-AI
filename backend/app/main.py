from fastapi import FastAPI

app = FastAPI(title='OStat Learn API')

@app.get('/health')
def health():
    return {'status': 'ok'}
