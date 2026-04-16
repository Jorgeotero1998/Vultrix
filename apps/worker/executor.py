import socket
import time

def run_security_scan(target):
    # Intentamos resolver el dominio si no es IP
    try:
        ip = socket.gethostbyname(target)
    except:
        return {"status": "error", "message": f"No se pudo resolver el host: {target}"}

    print(f"[VULTRIX] Escaneando IP: {ip} para el target: {target}")
    
    # Puertos críticos para auditar
    ports_to_check = [21, 22, 80, 443, 3306, 5432, 8080]
    results = []

    for port in ports_to_check:
        # Creamos un socket con timeout corto para no bloquearnos
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(0.5) 
        
        result = s.connect_ex((ip, port)) # 0 significa abierto
        if result == 0:
            results.append({
                "port": port,
                "status": "OPEN",
                "service": "active_service"
            })
        s.close()

    return {
        "status": "success",
        "ip": ip,
        "target": target,
        "scan_results": {
            "open_ports": results,
            "vulnerabilities_found": len(results),
            "threat_level": "CRITICAL" if len(results) > 4 else "LOW"
        },
        "timestamp": time.time()
    }
