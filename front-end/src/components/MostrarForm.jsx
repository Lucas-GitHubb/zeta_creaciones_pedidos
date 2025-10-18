import React, { useState, useEffect } from 'react';
import { Table, Select, Tag, message, Popconfirm } from 'antd';
import moment from 'moment';
import AppRequest from '../helpers/AppRequest';
import ErrorHandler from '../helpers/ErrorHandler';
import EditButton from './buttons/EditButton';
import DeleteButton from './buttons/DeleteButton';
import './MostrarForm.css';


const { Option } = Select;

const estadoColors = {
  pendiente: "red",
  iniciado: "gold",
  finalizado: "green",
  entregado: "blue"
};

const prioridadColors = {
  alta: "red",
  media: "gold",
  baja: "green"
};

const MostrarForm = () => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPedidos = async () => {
    setLoading(true);
    try {
      const data = await AppRequest.get('/pedidos');
      setPedidos(data);
    } catch (err) {
      console.error(err);
      ErrorHandler(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  // Componente interno para manejar el selector de estado
  const EstadoSelector = ({ record }) => {
    const [seleccion, setSeleccion] = useState(record.estado?.toLowerCase() || 'pendiente');
    const [visibleConfirm, setVisibleConfirm] = useState(false);

    const handleChange = (value) => {
      setSeleccion(value);
      setVisibleConfirm(true); // mostrar popup solo cuando se elige un valor nuevo
    };

    const handleConfirm = async () => {
      try {
        // Actualizamos localmente
        const updatedPedidos = pedidos.map(p =>
          p.id === record.id ? { ...p, estado: seleccion } : p
        );
        setPedidos(updatedPedidos);

        // Actualizamos en la base de datos
        await AppRequest.updateEstadoPedido(record.id, seleccion);
        message.success('Estado actualizado correctamente');
      } catch (err) {
        console.error(err);
        ErrorHandler(err);
      } finally {
        setVisibleConfirm(false); // ocultar el popup después de confirmar
      }
    };

    const handleCancel = () => {
      setSeleccion(record.estado?.toLowerCase() || 'pendiente'); // revertir al valor original
      setVisibleConfirm(false);
    };

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Tag color={estadoColors[seleccion]}>{seleccion.toUpperCase()}</Tag>

        <Popconfirm
          title="¿Desea guardar los cambios?"
          visible={visibleConfirm}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          okText="Sí"
          cancelText="No"
        >
          <Select
            value={seleccion}
            size="small"
            style={{ width: 120 }}
            onChange={handleChange}
          >
            <Option value="pendiente">Pendiente</Option>
            <Option value="iniciado">Iniciado</Option>
            <Option value="finalizado">Finalizado</Option>
            <Option value="entregado">Entregado</Option>
          </Select>
        </Popconfirm>
      </div>
    );
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Cliente', dataIndex: 'cliente', key: 'cliente' },
    { title: 'DNI', dataIndex: 'dni', key: 'dni' },
    { title: 'Pedidos', dataIndex: 'producto', key: 'producto'},
    { title: 'Cantidad', dataIndex: 'cantidad', key: 'cantidad' },
    { title: 'Precio', dataIndex: 'precio', key: 'precio', render: (val) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(val)},
    { title: 'Fecha Estimada', dataIndex: 'fecha_estimada', key: 'fecha', render: (fecha) => moment(fecha, 'YYYY-MM-DD').format('DD-MM-YYYY'),width: 400 },
    { title: 'Dirección', dataIndex: 'direccion',key: 'direccion'},
    { title: 'Telefono', dataIndex: 'telefono', key: 'telefono'},
    {
      title: 'Estado',
      dataIndex: 'estado',
      key: 'estado',
      render: (_, record) => <EstadoSelector record={record} />
    },
    {
      title: 'Plazo (días)',
      key: 'plazo',
      render: (_, record) => {
        const hoy = moment();
        const fechaEstimada = moment(record.fecha_estimada, 'YYYY-MM-DD');
        let diff = fechaEstimada.diff(hoy, 'days') + 1;
        if (diff < 0) diff = 0;
        let color = 'green'
        if (diff <= 10 && diff > 5) color = 'gold';
        if (diff <= 5) color = 'red';
          return (
                  <Tag color={color}>
                 {diff === 1 ? `${diff} día` : `${diff} días`}
                 </Tag>
    );
      },
    },
    {
      title: 'Prioridad',
      dataIndex: 'prioridad',
      key: 'prioridad',
      render: (prioridad) => {
        const prioridadKey = prioridad?.toLowerCase() || '-';
        return (
          <Tag color={prioridadColors[prioridadKey]}>
            {prioridadKey !== '-' ? prioridadKey.toUpperCase() : '-'}
          </Tag>
        );
      },
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <EditButton
            record={record}
            onUpdated={(id, nuevoRegistro) => {
              const updated = pedidos.map(p =>
                p.id === id ? { ...p, ...nuevoRegistro } : p
              );
              setPedidos(updated);
            }}
          />
          <DeleteButton
            recordId={record.id}
            onDeleted={(id) => {
              setPedidos(pedidos.filter(p => p.id !== id));
            }}
          />
        </div>
      ),
    }
  ];

  return (
    <div className="mostrar-form-container">
      <h2>Pedidos en curso</h2>
      <Table  className="mostrar-form-table"
      columns={columns} 
      dataSource={pedidos} 
      rowKey="id" 
      loading={loading} />
    </div>
  );
};

export default MostrarForm;
