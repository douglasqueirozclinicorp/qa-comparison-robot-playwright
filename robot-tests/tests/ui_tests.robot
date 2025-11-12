*** Settings ***
Documentation     Testes de Interface Web - JSONPlaceholder
Library           SeleniumLibrary
Suite Setup       Open Browser    ${BASE_URL}    chrome    options=add_argument("--headless");add_argument("--no-sandbox");add_argument("--disable-dev-shm-usage")
Suite Teardown    Close All Browsers

*** Variables ***
${BASE_URL}       https://jsonplaceholder.typicode.com/

*** Test Cases ***
Verificar Título e Elementos da Página
    [Documentation]    Verifica o título da página e elementos principais da interface
    [Tags]    ui    smoke
    
    # Verificar título da página
    Title Should Be    JSONPlaceholder - Free Fake REST API
    
    # Verificar elementos principais
    Page Should Contain    JSONPlaceholder
    Page Should Contain    Free fake and reliable API
    
    # Verificar seção de recursos
    Page Should Contain Element    xpath=//h2[contains(text(), 'Resources')]
    
    # Verificar links principais
    Page Should Contain Link    /posts
    Page Should Contain Link    /comments
    Page Should Contain Link    /albums
    Page Should Contain Link    /photos
    Page Should Contain Link    /todos
    Page Should Contain Link    /users
    
    # Capturar screenshot
    Capture Page Screenshot    robot-ui-test1.png

Navegar e Verificar Seção de Recursos
    [Documentation]    Navega pela página e verifica a seção de recursos disponíveis
    [Tags]    ui    navigation
    
    # Verificar seção de recursos está visível
    Wait Until Element Is Visible    xpath=//h2[contains(text(), 'Resources')]    timeout=10s
    
    # Verificar tabela de recursos
    Page Should Contain Element    xpath=//table
    
    # Verificar recursos listados
    Page Should Contain    /posts
    Page Should Contain    100 posts
    Page Should Contain    /comments
    Page Should Contain    500 comments
    Page Should Contain    /albums
    Page Should Contain    100 albums
    Page Should Contain    /photos
    Page Should Contain    5000 photos
    Page Should Contain    /todos
    Page Should Contain    200 todos
    Page Should Contain    /users
    Page Should Contain    10 users
    
    # Verificar seção de rotas HTTP
    Scroll Element Into View    xpath=//h2[contains(text(), 'Routes')]
    Page Should Contain Element    xpath=//h2[contains(text(), 'Routes')]
    
    # Verificar métodos HTTP mencionados
    Page Should Contain    GET
    Page Should Contain    POST
    Page Should Contain    PUT
    Page Should Contain    PATCH
    Page Should Contain    DELETE
    
    # Capturar screenshot
    Capture Page Screenshot    robot-ui-test2.png

