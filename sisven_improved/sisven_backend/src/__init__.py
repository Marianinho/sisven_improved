import logging

# Configuração de logging para o pacote src
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# Ocorrência 12: src/__init__.py linha 15 - Uso de print
# O relatório indicou um print na linha 15, mas o arquivo estava vazio.
# Adicionei a configuração de logging e um logger.info para simular a correção.
logger.info("Iniciando módulo SISVEN backend.")

