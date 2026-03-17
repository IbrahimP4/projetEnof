#!/bin/bash
# ============================================================
#  GED ENOF - Script de demarrage automatique
#  Lance MySQL, PHP backend, React frontend en une commande
# ============================================================

set -e

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'
BOLD='\033[1m'

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo ""
echo -e "${BLUE}${BOLD}========================================${NC}"
echo -e "${BLUE}${BOLD}   GED ENOF - Demarrage automatique${NC}"
echo -e "${BLUE}${BOLD}========================================${NC}"
echo ""

# ---- 1. Verifier MySQL ----
echo -e "${YELLOW}[1/5]${NC} Verification de MySQL..."
if command -v mysql &> /dev/null; then
    # Tenter de se connecter
    if mysql -u root -e "SELECT 1" &> /dev/null; then
        echo -e "  ${GREEN}OK${NC} MySQL est accessible"
    elif mysql -u root -p -e "SELECT 1" &> /dev/null 2>&1; then
        echo -e "  ${GREEN}OK${NC} MySQL est accessible (avec mot de passe)"
    else
        echo -e "  ${YELLOW}ATTENTION${NC} MySQL n'est pas demarre"
        # Essayer de demarrer MySQL selon le systeme
        if command -v brew &> /dev/null; then
            echo -e "  Demarrage via Homebrew..."
            brew services start mysql 2>/dev/null || true
            sleep 2
        elif command -v systemctl &> /dev/null; then
            echo -e "  Demarrage via systemctl..."
            sudo systemctl start mysql 2>/dev/null || sudo systemctl start mysqld 2>/dev/null || true
            sleep 2
        fi
    fi
else
    echo -e "  ${RED}ERREUR${NC} MySQL n'est pas installe"
    echo -e "  Installez MySQL: ${BOLD}brew install mysql${NC}"
    exit 1
fi

# ---- 2. Creer la base de donnees si necessaire ----
echo -e "${YELLOW}[2/5]${NC} Configuration de la base de donnees..."
DB_NAME="ged_enof"

# Verifier si la BDD existe
if mysql -u root -e "USE $DB_NAME" 2>/dev/null; then
    echo -e "  ${GREEN}OK${NC} Base '$DB_NAME' existe deja"
else
    echo -e "  Creation de la base '$DB_NAME'..."
    mysql -u root -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    echo -e "  ${GREEN}OK${NC} Base '$DB_NAME' creee"
fi

# Appliquer le schema
if [ -f "$PROJECT_DIR/sql/schema.sql" ]; then
    echo -e "  Application du schema..."
    mysql -u root "$DB_NAME" < "$PROJECT_DIR/sql/schema.sql" 2>/dev/null || true
    echo -e "  ${GREEN}OK${NC} Schema applique"
fi

# Appliquer les migrations
if [ -f "$PROJECT_DIR/sql/migrations.sql" ]; then
    echo -e "  Application des migrations..."
    mysql -u root "$DB_NAME" < "$PROJECT_DIR/sql/migrations.sql" 2>/dev/null || true
    echo -e "  ${GREEN}OK${NC} Migrations appliquees"
fi

# ---- 3. Verifier les dependances frontend ----
echo -e "${YELLOW}[3/5]${NC} Verification des dependances frontend..."
if [ ! -d "$PROJECT_DIR/frontend/node_modules" ]; then
    echo -e "  Installation des packages npm..."
    cd "$PROJECT_DIR/frontend"
    npm install
    cd "$PROJECT_DIR"
    echo -e "  ${GREEN}OK${NC} Dependances installees"
else
    echo -e "  ${GREEN}OK${NC} node_modules existe deja"
fi

# ---- 4. Creer le dossier uploads ----
echo -e "${YELLOW}[4/5]${NC} Verification du dossier uploads..."
UPLOAD_DIR="$PROJECT_DIR/storage/uploads"
mkdir -p "$UPLOAD_DIR"
echo -e "  ${GREEN}OK${NC} Dossier uploads pret ($UPLOAD_DIR)"

# ---- 5. Demarrer les serveurs ----
echo -e "${YELLOW}[5/5]${NC} Demarrage des serveurs..."
echo ""

# Fonction pour arreter proprement les processus
cleanup() {
    echo ""
    echo -e "${YELLOW}Arret des serveurs...${NC}"
    kill $PHP_PID 2>/dev/null || true
    kill $VITE_PID 2>/dev/null || true
    echo -e "${GREEN}Serveurs arretes. Au revoir !${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Demarrer le backend PHP
echo -e "  Demarrage du backend PHP sur ${BOLD}http://localhost:8080${NC}"
php -d display_errors=1 -S localhost:8080 -t "$PROJECT_DIR" "$PROJECT_DIR/router.php" > /tmp/ged_php.log 2>&1 &
PHP_PID=$!
sleep 1

# Verifier que PHP a bien demarre
if kill -0 $PHP_PID 2>/dev/null; then
    echo -e "  ${GREEN}OK${NC} Backend PHP demarre (PID: $PHP_PID)"
else
    echo -e "  ${RED}ERREUR${NC} Le backend PHP n'a pas demarre"
    echo -e "  Verifiez les logs: ${BOLD}cat /tmp/ged_php.log${NC}"
    exit 1
fi

# Demarrer le frontend React
echo -e "  Demarrage du frontend React sur ${BOLD}http://localhost:3000${NC}"
cd "$PROJECT_DIR/frontend"
npx vite --port 3000 > /tmp/ged_vite.log 2>&1 &
VITE_PID=$!
cd "$PROJECT_DIR"
sleep 2

# Verifier que Vite a bien demarre
if kill -0 $VITE_PID 2>/dev/null; then
    echo -e "  ${GREEN}OK${NC} Frontend React demarre (PID: $VITE_PID)"
else
    echo -e "  ${RED}ERREUR${NC} Le frontend React n'a pas demarre"
    echo -e "  Verifiez les logs: ${BOLD}cat /tmp/ged_vite.log${NC}"
    kill $PHP_PID 2>/dev/null
    exit 1
fi

echo ""
echo -e "${GREEN}${BOLD}========================================${NC}"
echo -e "${GREEN}${BOLD}   Tout est pret !${NC}"
echo -e "${GREEN}${BOLD}========================================${NC}"
echo ""
echo -e "  ${BOLD}Frontend :${NC}  http://localhost:3000"
echo -e "  ${BOLD}Backend  :${NC}  http://localhost:8080"
echo -e "  ${BOLD}Base     :${NC}  MySQL -> $DB_NAME"
echo ""
echo -e "  ${BOLD}Raccourcis clavier :${NC}"
echo -e "    Ctrl+K  ->  Recherche rapide"
echo -e "    Ctrl+U  ->  Televerser un document"
echo ""
echo -e "  ${YELLOW}Appuyez sur Ctrl+C pour tout arreter${NC}"
echo ""

# Attendre que l'un des processus se termine
wait $PHP_PID $VITE_PID 2>/dev/null
cleanup
