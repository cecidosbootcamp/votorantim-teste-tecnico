# imports
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
import pandas as pd
import os
import re
import time


# configurações iniciais

# como o arquivo é legal não estava sendo permitido manipulação no banco de dados
# então desabilitamos as opções que tiram isso
options = Options()
options.add_argument("--allow-file-access-from-files")
options.add_argument("--disable-web-security")
options.add_argument("--disable-site-isolation-trials")
options.add_experimental_option("detach", True)
driver = webdriver.Chrome(options=options)

# camihos
path="file:///home/chesh/Dropbox/PROGRAMMING/Votorantim Teste Técnico/Site/index.html"
sheetsPath = '/home/chesh/Dropbox/PROGRAMMING/Votorantim Teste Técnico/Automação/'

def InsereValores(row,driver,colunas):
    #espera carregar um dos campos para garantir que a automação não vai se perder no DOM
    #e então insere todos os dados da linha da tabela
    for i in range(0,len(row)):
        print(row[row.index[i]])
        element = WebDriverWait(driver,10).until(EC.element_to_be_clickable((By.ID,colunas[i])))
        driver.execute_script("arguments[0].value = arguments[1];",element, row[row.index[i]])


# Fluxo de Clientes
def CadastroCliente(row,driver):
    try:
        print(f"Inserindo cadastro: {row['Nome']} {row['Sobrenome']} - {row['Telefone']} - {row['Data de Nascimento']} - {row['Email']} - {row['CEP']}")
        #espera o botão cadCli estar clicável
        element = WebDriverWait(driver,10).until(EC.element_to_be_clickable((By.ID,'cadCli')))
        element.click()

        colunas = ['nome','sobrenome','telefone','nasc','email','cep']
        InsereValores(row,driver,colunas)

        element = driver.find_element(By.ID,'cepBotao')
        element.click()
        time.sleep(1)
        novaRua = driver.find_element(By.ID,'rua').get_attribute('value')
        if novaRua == '':
            print('Houve um Timeout na API de CEP')
            return 'Erro de Timeout'
        element = driver.find_element(By.ID,'criaCliBotao').click()

        element = WebDriverWait(driver, 10).until(EC.alert_is_present())
        print(element.text)
        idRetorno = element.text.split(':')[1]
        element.accept()
        return idRetorno
    except Exception as e:
        print(f'Erro em CadastroCliente(): {e}')

def LePlanilhaClientes():
    try:     
        dbCadCli = pd.read_csv(os.path.join(sheetsPath,'Cadastro Cliente.csv'))
        #normaliza números de telefone pra facilitar automação
        dbCadCli['Telefone'] = dbCadCli['Telefone'].apply(lambda x: re.sub(r"\D", "", x))
        dbCadCli['Código do Cliente'] = dbCadCli.apply(lambda x: CadastroCliente(x,driver),axis=1)
        print(dbCadCli)
        dbCadCli.to_csv('Cadastro Cliente Resultado.csv',index=False)
        return True
    except FileNotFoundError:
        print('Planilha de cadastro de cliente não localizada.')
    except Exception as e:
        print(f"Erro ao tentar ler planilha: {e}")
    return False

# Fluxo de Produto
def CadastroProduto(row,driver):
    try:
        print(f"Inserindo cadastro: {row['Código']} - {row['Nome']} - {row['Descrição']} - {row['Valor']} - {row['Data do Cadastro']}")
        #espera o botão cadCli estar clicável
        element = WebDriverWait(driver,10).until(EC.element_to_be_clickable((By.ID,'cadProd')))
        element.click()
        colunas = ['cod','nome','desc','valor','data']
        InsereValores(row,driver,colunas)

        element = driver.find_element(By.ID,'criaProdBotao').click()

        element = WebDriverWait(driver, 10).until(EC.alert_is_present())
        print(element.text)
        idRetorno = element.text.split(':')[1]
        element.accept()
        return idRetorno
    except Exception as e:
        print(f'Erro em CadastroCliente(): {e}')

def LePlanilhaProdutos():
    try:     
        dbCadProd = pd.read_csv(os.path.join(sheetsPath,'Cadastro Produto.csv'))
        dbCadProd['Status'] = dbCadProd.apply(lambda x: CadastroProduto(x,driver),axis=1)
        print(dbCadProd)
        dbCadProd.to_csv('Cadastro Produto Resultado.csv',index=False)
        return True
    except FileNotFoundError:
        print('Planilha de cadastro de cliente não localizada.')
    except Exception as e:
        print(f"Erro ao tentar ler planilha: {e}")
    return False

# Abre o navegador na página inicial
driver.get(path)
#Tenta Ler a planilha de clientes, se der certo continua cadastro, se não vai pra proxima
if LePlanilhaClientes():
    print('Cadastro de Clientes concluído')
# Mesma coisa, com produtos
if LePlanilhaProdutos():
    print('Cadastro de Produtos concluído')
# if LePlanilhaVendas():
#     print('Cadastro de Produtos concluído')
input('Pressione qualquer Tecla para encerrar')
driver.close()
