<?php

/**
 * HTTP Router with REST API support.
 * Supports GET, POST, PUT, DELETE and route parameters like {id}.
 */
class Router
{
    private array $routes = [];

    public function addRoute(string $method, string $path, array $handler): void
    {
        $this->routes[] = [
            'method'  => strtoupper($method),
            'path'    => $path,
            'handler' => $handler,
        ];
    }

    public function dispatch(string $uri, string $method): void
    {
        $uri = trim($uri, '/');
        $method = strtoupper($method);

        // Handle CORS preflight
        if ($method === 'OPTIONS') {
            http_response_code(204);
            return;
        }

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }

            $params = $this->matchRoute($route['path'], $uri);
            if ($params !== false) {
                [$class, $action] = $route['handler'];
                $controller = new $class();
                call_user_func_array([$controller, $action], $params);
                return;
            }
        }

        // 404 - JSON for API routes, HTML for others
        http_response_code(404);
        if (str_starts_with($uri, 'api/')) {
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Route non trouvée']);
        } else {
            echo '<h2>404 - Page non trouvée</h2>';
        }
    }

    private function matchRoute(string $pattern, string $uri): array|false
    {
        $patternParts = explode('/', trim($pattern, '/'));
        $uriParts = explode('/', $uri);

        if (count($patternParts) !== count($uriParts)) {
            return false;
        }

        $params = [];
        foreach ($patternParts as $i => $part) {
            if (str_starts_with($part, '{') && str_ends_with($part, '}')) {
                $params[] = $uriParts[$i];
            } elseif ($part !== $uriParts[$i]) {
                return false;
            }
        }

        return $params;
    }
}
