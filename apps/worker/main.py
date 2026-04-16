import redis
import json
import requests
import time
from executor import run_security_scan

API_URL = "http://localhost:4000/workflows/status"

def start_worker():
    # Conexión a Redis
    r = redis.Redis(host='localhost', port=6379, decode_responses=True)
    pubsub = r.pubsub()
    pubsub.subscribe('vultrix_tasks')
    
    print("[VULTRIX WORKER] Escuchando tareas con modo Resiliencia activado...")
    
    for message in pubsub.listen():
        if message['type'] == 'message':
            data = json.loads(message['data'])
            log_id = data.get('logId')
            target = data.get('target')
            
            print(f"[VULTRIX] Ejecutando: {target} (ID: {log_id})")
            
            # Ejecución del escaneo real
            result = run_security_scan(target)
            
            # Lógica de Reintentos para reportar a la API
            success = False
            attempts = 0
            max_attempts = 5
            
            while not success and attempts < max_attempts:
                try:
                    response = requests.patch(f"{API_URL}/{log_id}", json={
                        "status": "COMPLETED",
                        "output": result
                    })
                    if response.status_code == 200:
                        print(f"[VULTRIX] Reporte exitoso a la API para {log_id}")
                        success = True
                    else:
                        print(f"[!] API respondió con error {response.status_code}. Reintentando...")
                except requests.exceptions.ConnectionError:
                    attempts += 1
                    print(f"[!] API fuera de línea. Reintento {attempts}/{max_attempts} en 5s...")
                    time.sleep(5)
            
            if not success:
                print(f"[CRITICAL] No se pudo reportar el resultado de {log_id} tras {max_attempts} intentos.")

if __name__ == "__main__":
    start_worker()
