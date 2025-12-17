import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme, GlobalStyles } from '@mui/material';
import Dashboard from './pages/Dashboard';
import PortfolioDetails from './pages/PortfolioDetails';

const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#00e676', // Verde Neon (Matrix/Hacker)
        },
        secondary: {
            main: '#ffd700', // Dourado (Riqueza/Gold)
        },
        background: {
            default: '#050505', // Preto Absoluto (quase)
            paper: '#0a0a0a',   // Preto levemente mais claro para cartões
        },
        text: {
            primary: '#ffffff',
            secondary: '#b0b0b0',
        }
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase', // Estilo mais industrial/futurista
        },
        h6: {
            fontWeight: 600,
            letterSpacing: '0.5px',
        }
    },
    components: {
        // Customizando os CARDS para terem brilho NEON
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundColor: '#111',
                    border: '1px solid #333',
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                        transform: 'translateY(-5px)', // Levita levemente
                        borderColor: '#00e676',        // Borda fica Verde Neon
                        boxShadow: '0 0 20px rgba(0, 230, 118, 0.4)', // Brilho externo (Glow)
                    },
                },
            },
        },
        // Botões com estilo mais agressivo
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    textTransform: 'none',
                    fontWeight: 'bold',
                },
                containedPrimary: {
                    background: 'linear-gradient(45deg, #00e676 30%, #69f0ae 90%)', // Degradê Verde
                    color: '#000', // Texto preto no fundo verde para contraste alto
                    boxShadow: '0 3px 5px 2px rgba(0, 230, 118, .3)',
                }
            }
        },
        // Barra superior escura
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#000000',
                    borderBottom: '1px solid #333',
                    boxShadow: 'none',
                }
            }
        }
    },
});

function App() {
    return (
        <ThemeProvider theme={darkTheme}>
            <CssBaseline />

            {/* Estilos Globais atualizados para TELA CHEIA */}
            <GlobalStyles styles={{
                html: { height: '100%', width: '100%' },
                body: {
                    height: '100%',
                    width: '100%',
                    margin: 0,
                    padding: 0,
                    backgroundColor: "#050505", // Garante fundo preto mesmo no bounce do scroll
                    scrollbarColor: "#333 #050505",
                    "&::-webkit-scrollbar, & *::-webkit-scrollbar": {
                        backgroundColor: "#050505",
                        width: '8px',
                    },
                    "&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb": {
                        borderRadius: 8,
                        backgroundColor: "#333",
                        minHeight: 24,
                        border: "2px solid #050505",
                    },
                    "&::-webkit-scrollbar-thumb:focus, & *::-webkit-scrollbar-thumb:focus": {
                        backgroundColor: "#00e676",
                    },
                },
                "#root": {
                    height: '100%',
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                }
            }} />

            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/portfolio/:id" element={<PortfolioDetails />} />
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}

export default App;