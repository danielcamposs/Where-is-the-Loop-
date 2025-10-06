import { loadDb } from "./config.js";

let connection = null;

/**
 * Modificado: Inicializa a conexão com o banco de dados sem carregar o arquivo Parquet.
 */
export async function initializeDatabase() {
  try {
    const db = await loadDb();
    connection = await db.connect();

    // --- A LÓGICA QUE CARREGAVA O ARQUIVO 'spotify.parquet' FOI REMOVIDA ---

    console.log("Conexão com o banco de dados inicializada com sucesso");
    return connection;
  } catch (error) {
    console.error("Erro ao inicializar o banco de dados:", error);
    throw error;
  }
}

/**
 * Retorna a conexão ativa ou inicializa uma nova se não existir.
 */
export async function getConnection() {
  if (!connection) {
    return await initializeDatabase();
  }
  return connection;
}

/**
 * Função auxiliar para executar queries SQL genéricas.
 */
export async function executeQuery(sql) {
  try {
    const conn = await getConnection();
    const result = await conn.query(sql);
    const data = result.toArray().map(row => ({ ...row }));
    return data;
  } catch (error) { // A CORREÇÃO FOI APLICADA AQUI
    console.error("Erro ao executar a query:", error);
    throw error;
  }
}


// --- ATENÇÃO COM AS FUNÇÕES ABAIXO ---

/**
 * ⚠️ ATENÇÃO: Esta função irá falhar, pois a tabela 'spotify' não existe mais.
 */
export async function getTableInfo() {
  try {
    const conn = await getConnection();
    // A query abaixo vai causar um erro porque a tabela 'spotify' não é mais criada.
    const result = await conn.query("DESCRIBE spotify");
    return result.toArray();
  } catch (error) {
    console.error("Erro ao obter informações da tabela:", error);
    throw error;
  }
}

/**
 * ⚠️ ATENÇÃO: Esta função também irá falhar, pois a tabela 'spotify' não existe mais.
 */
export async function getTotalRecords() {
  try {
    const conn = await getConnection();
    // A query abaixo vai causar um erro porque a tabela 'spotify' não é mais criada.
    const result = await conn.query("SELECT COUNT(*) as total FROM spotify");
    return result.toArray()[0].total;
  } catch (error) {
    console.error("Erro ao obter o total de registros:", error);
    throw error;
  }
}